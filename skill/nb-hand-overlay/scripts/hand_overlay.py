"""Add a fingertip gesture to a finished SDR video or render an alpha-only hand."""
import argparse
from fractions import Fraction
import json
import math
import os
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import cv2 as cv
import numpy as np


FFMPEG = os.environ.get("FFMPEG", "ffmpeg")
FFPROBE = os.environ.get("FFPROBE", "ffprobe")


def video_info(path):
    cmd = [FFPROBE, "-v", "error", "-select_streams", "v:0", "-show_streams", "-show_format", "-of", "json", str(path)]
    data = json.loads(subprocess.check_output(cmd))
    s = data["streams"][0]
    if s.get("color_transfer") in {"arib-std-b67", "smpte2084"}:
        raise ValueError("This hand is graded for SDR. Supply an SDR export of the shot.")
    w,h = s["width"],s["height"]
    rotation = next((item["rotation"] for item in s.get("side_data_list",[]) if "rotation" in item),0)
    if abs(round(rotation)) % 180 == 90:
        w,h = h,w
    fps = Fraction(s["avg_frame_rate"] if s["avg_frame_rate"] not in ("0/0","0/1") else s["r_frame_rate"]).limit_denominator(100100)
    # For variable-rate media the source timestamps still drive the final composite.
    if fps < 1 or fps > 120:
        raise ValueError("Cannot determine a usable frame rate from this input.")
    return w,h,fps,float(s.get("duration") or data["format"]["duration"])


def read_track(path,duration):
    doc=json.loads(path.read_text(encoding="utf-8"))
    gestures=doc["gestures"]
    size=float(doc.get("hand_scale",1))
    if not gestures or not .15<=size<=4:
        raise ValueError("Supply gestures and a hand_scale from 0.15 to 4.")
    previous=0.
    for g in gestures:
        a,b,c,d=[float(g[k]) for k in ("enter","down","up","exit")]
        if not previous<=a<b<=c<d<=duration+.001:
            raise ValueError("Check each gesture's enter, down, up and exit times against the input duration.")
        p=np.asarray(g["points"],np.float64)
        if p.ndim!=2 or p.shape[1]!=3 or len(p)==0 or not np.isfinite(p).all():
            raise ValueError("Points must be [seconds,x,y].")
        if (np.diff(p[:,0])<=0).any() or p[0,0]<b-.001 or p[-1,0]>c+.001 or (p[:,1:]<0).any() or (p[:,1:]>1).any():
            raise ValueError("Use ascending times between down and up and normalized x/y positions (0–1).")
        g["points"]=p
        previous=d
    return gestures,size


def ease(t):
    u=float(np.clip(t,0,1))
    return u*u*u*(10+u*(-15+6*u))


class Hand:
    def __init__(self,w,h,size):
        self.w,self.h=w,h
        self.unit=min(w,h)/1080
        scale=.64*self.unit*size
        asset_path=Path(__file__).resolve().parents[1]/"assets"/"hand.png"
        asset=cv.imdecode(np.fromfile(asset_path,dtype=np.uint8),cv.IMREAD_UNCHANGED)
        if asset is None or asset.shape[2]!=4:
            raise ValueError("Cannot read assets/hand.png with its alpha channel.")
        raw=asset.astype(np.float32)/255
        raw[:,:,:3]*=raw[:,:,3:4]
        self.image=cv.resize(raw,None,fx=scale,fy=scale,interpolation=cv.INTER_AREA if scale<=1 else cv.INTER_LINEAR)
        self.anchor=np.array([146.,64.])*scale
        ih,iw=self.image.shape[:2]
        self.xx,self.yy=np.meshgrid(np.arange(iw,dtype=np.float32),np.arange(ih,dtype=np.float32))
        self.weight=np.exp(-((self.xx-self.anchor[0])/(299*scale))**2-((self.yy-self.anchor[1])/(220*scale))**2)
        self.scale=scale

    def draw(self,canvas,t,g):
        enter,down,up,end=(g[k] for k in ("enter","down","up","exit"))
        p=g["points"]
        tx=np.interp(t,p[:,0],p[:,1])*(self.w-1)
        ty=np.interp(t,p[:,0],p[:,2])*(self.h-1)
        arrive=ease((t-enter)/(down-enter))
        leave=ease((t-up)/(end-up))
        hover=1-ease(((t-enter)/(down-enter)-.67)/.33)+ease((t-up)/min(.18,end-up))
        travel=max(.48*self.w,self.w+120*self.unit-tx)
        x=tx+travel*(1-arrive+leave)+hover*7*self.unit
        y=ty+(1-arrive+leave)*.55*travel-hover*24*self.unit
        if x>self.w+100*self.unit:
            return
        pressure=ease((t-down)/.16)*(1-ease((t-up)/.17))
        bx=(5*hover-5*pressure)*self.scale
        by=(-24*hover+17*pressure)*self.scale
        local=cv.remap(self.image,self.xx-self.weight*bx,self.yy-self.weight*by,cv.INTER_LINEAR)
        tip=self.anchor+[bx,by]
        rotation=-4*(1-arrive)+4*leave+float(g.get("wrist_turn",0))*ease((t-down)/max(.05,up-down))
        affine=cv.getRotationMatrix2D(tuple(tip),rotation,1+.018*hover)
        affine[:,2]+=[x-tip[0],y-tip[1]]
        # Transform the full asset bounds first so rotations or landscape crops cannot clip the wrist internally.
        ih,iw=local.shape[:2]
        corners=np.float32([[[0,0],[iw,0],[iw,ih],[0,ih]]])
        bounds=cv.transform(corners,affine)[0]
        pad=math.ceil(58*self.unit)
        left,top=np.maximum(0,np.floor(bounds.min(axis=0)).astype(int)-pad)
        right,bottom=np.minimum([self.w,self.h],np.ceil(bounds.max(axis=0)).astype(int)+pad)
        if left>=right or top>=bottom:
            return
        affine[:,2]-=[left,top]
        layer=cv.warpAffine(local,affine,(int(right-left),int(bottom-top)),flags=cv.INTER_LINEAR)
        alpha=layer[:,:,3]
        yy,xx=np.indices(alpha.shape,dtype=np.float32)
        dist=np.minimum(1,np.hypot(xx+left-x,yy+top-y)/(255*self.unit))
        air=min(1.,hover+1-arrive+leave)
        shadow=cv.remap(alpha,xx-(3+13*dist+12*air)*self.unit,yy-(4+19*dist+15*air)*self.unit,cv.INTER_LINEAR)
        shadow=cv.GaussianBlur(shadow,(0,0),max(.6,(5+4*air)*self.unit))*(.34-.12*air)
        combined=alpha+(1-alpha)*shadow
        # Return straight-alpha BGRA suitable for both FFmpeg overlay and ProRes 4444.
        rgb=layer[:,:,:3]*np.float32([.79,.85,.92])/np.maximum(combined[:,:,None],1e-6)
        area=canvas[top:bottom,left:right]
        area[:,:,:3]=np.clip(rgb*255+.5,0,255).astype(np.uint8)
        area[:,:,3]=np.clip(combined*255+.5,0,255).astype(np.uint8)


def make_layer(path,w,h,fps,gestures,size):
    first=math.floor(gestures[0]["enter"]*fps+1e-8)
    last=math.ceil(gestures[-1]["exit"]*fps-1e-8)
    hand=Hand(w,h,size)
    cmd=[FFMPEG,"-v","error","-y","-f","rawvideo","-pixel_format","bgra","-video_size",f"{w}x{h}",
         "-framerate",str(fps),"-i","pipe:0","-an","-vf","scale=out_color_matrix=bt709",
         "-c:v","prores_ks","-profile:v","4444","-pix_fmt","yuva444p10le","-alpha_bits","16",
         "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-threads","4",str(path)]
    canvas=np.zeros((h,w,4),np.uint8)
    index=0
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
        for f in range(first,last):
            t=float(f/fps)
            canvas.fill(0)
            while index+1<len(gestures) and t>=gestures[index]["exit"]:
                index+=1
            g=gestures[index]
            if g["enter"]<=t<g["exit"]:
                hand.draw(canvas,t,g)
            proc.stdin.write(memoryview(canvas))
        proc.stdin.close()
        if proc.wait():
            raise RuntimeError("Failed to encode the transparent layer.")
    return float(first/fps)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("input",type=Path)
    parser.add_argument("track",type=Path)
    parser.add_argument("output",type=Path)
    parser.add_argument("--layer",action="store_true",help="Export a transparent MOV for the editor timeline.")
    args=parser.parse_args()
    ext=".mov" if args.layer else ".mp4"
    if args.output.exists() or args.output.suffix.lower()!=ext:
        parser.error(f"Use a new {ext} output filename.")
    w,h,fps,duration=video_info(args.input)
    gestures,size=read_track(args.track,duration)
    with TemporaryDirectory(dir=args.output.parent) as temp:
        layer=Path(temp)/"hand.mov"
        start=make_layer(layer,w,h,fps,gestures,size)
        result=layer
        if not args.layer:
            result=Path(temp)/"result.mp4"
            effect=f"[1:v]setpts=PTS-STARTPTS+{start:.9f}/TB[hand];[0:v][hand]overlay=eof_action=pass:repeatlast=0:alpha=straight[v]"
            subprocess.run([FFMPEG,"-v","error","-y","-i",str(args.input),"-i",str(layer),"-filter_complex",effect,
                            "-map","[v]","-map","0:a?","-map_metadata","0","-map_chapters","0","-fps_mode","passthrough",
                            "-c:v","libx264","-crf","16","-preset","veryfast","-pix_fmt","yuv420p","-c:a","copy",
                            "-movflags","+faststart",str(result)],check=True)
        # The temporary output is on the same volume as its destination.
        # Reserve the new name even on disks without hard-link support.
        with args.output.open("xb"):
            pass
        try:
            os.replace(result,args.output)
        except OSError:
            args.output.unlink(missing_ok=True)
            raise
    if args.layer:
        print(f"Place the transparent hand at {start:.6f} seconds on the original timeline.")


if __name__=="__main__":
    main()
