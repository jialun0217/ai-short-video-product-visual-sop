"""Track a visible control or cursor inside a finished shot and save fingertip positions."""
import argparse
import json
from pathlib import Path
import subprocess
import cv2 as cv
import numpy as np

from hand_overlay import FFMPEG, video_info


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("input",type=Path)
    p.add_argument("output",type=Path)
    p.add_argument("--box",type=int,nargs=4,required=True,metavar=("X","Y","W","H"))
    p.add_argument("--anchor",type=float,nargs=2,default=(.5,.5),help="Fingertip location inside the box, x/y fractions.")
    for field in ("enter","down","up","exit"):
        p.add_argument("--"+field,type=float,required=True)
    p.add_argument("--search",type=int,default=60,help="Search radius per frame, in final-image pixels.")
    args=p.parse_args()
    w,h,fps,duration=video_info(args.input)
    x,y,bw,bh=args.box
    ax,ay=args.anchor
    if not (0<=x<x+bw<=w and 0<=y<y+bh<=h and min(bw,bh)>=6 and 0<=ax<=1 and 0<=ay<=1):
        p.error("The template and its anchor must be inside the displayed image.")
    if not 0<=args.enter<args.down<=args.up<args.exit<=duration or args.search<=0:
        p.error("Check times and search radius.")
    if args.output.exists():
        p.error("Choose a new JSON filename.")
    count=int((args.up-args.down)*fps+.000001)+1
    cmd=[FFMPEG,"-v","error","-ss",str(args.down),"-i",str(args.input),"-vf",f"fps={fps}",
         "-frames:v",str(count),"-an","-f","rawvideo","-pix_fmt","bgr24","pipe:1"]
    points=[]
    with subprocess.Popen(cmd,stdout=subprocess.PIPE) as proc:
        try:
            for i in range(count):
                t=round(args.down+float(i/fps),6)
                raw=proc.stdout.read(w*h*3)
                if len(raw)!=w*h*3:
                    raise ValueError(f"No image at {t}s.")
                image=np.frombuffer(raw,np.uint8).reshape(h,w,3)
                if i==0:
                    template=image[y:y+bh,x:x+bw].copy()
                    if np.max(np.std(template,axis=(0,1)))<5:
                        raise ValueError("Include a distinctive edge in the template.")
                else:
                    r=args.search
                    left,top=max(0,x-r),max(0,y-r)
                    crop=image[top:min(h,y+bh+r),left:min(w,x+bw+r)]
                    scores=cv.matchTemplate(crop,template,cv.TM_CCOEFF_NORMED)
                    _,score,_,offset=cv.minMaxLoc(scores)
                    if score<.68:
                        raise ValueError(f"Lost target at {t}s. Change the box or set keyframes manually.")
                    x,y=left+offset[0],top+offset[1]
                points.append([t,round((x+ax*(bw-1))/(w-1),7),round((y+ay*(bh-1))/(h-1),7)])
        finally:
            proc.stdout.close()
        if proc.wait():
            raise RuntimeError("Could not decode the tracking interval.")
    g={k:getattr(args,k) for k in ("enter","down","up","exit")}
    g["points"]=points
    with args.output.open("x",encoding="utf-8") as fp:
        json.dump({"hand_scale":1.,"gestures":[g]},fp,ensure_ascii=False,indent=2)
        fp.write("\n")


if __name__=="__main__":
    main()
