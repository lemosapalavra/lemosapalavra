import { ReactNode } from "react";
export type FrameVariant = "gold" | "green" | "silver";
export default function ColonialVideoFrame({children,className=""}:{children:ReactNode;className?:string;variant?:FrameVariant;aspect?:string}){
return <div className={`absolute inset-0 h-full w-full bg-black border-0 p-0 rounded-none ${className}`}>{children}</div>;
}
