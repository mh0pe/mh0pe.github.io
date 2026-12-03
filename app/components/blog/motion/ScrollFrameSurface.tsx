import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react";
import type { MotionStory } from "@/app/data/article-motion";
import { StoryScene } from "@/app/components/blog/motion/StoryScene";

export type ScrollFrameRef = { seekTo: (frame: number) => void; getContainerNode: () => HTMLDivElement | null };

// The film supplies StoryScene with useCurrentFrame(). Here the reader's
// scroll is the clock for that exact same scene. There is no media playback.
export function ScrollFrameSurface({ ref, story, instance, initialFrame, onSceneReady }: {
  ref: Ref<ScrollFrameRef>; story: MotionStory; instance: string; initialFrame: number;
  onSceneReady: (svg: SVGSVGElement, frame: number) => boolean;
}) {
  const [frame, seekTo] = useState(initialFrame);
  const container = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({ seekTo, getContainerNode: () => container.current }), []);
  useLayoutEffect(() => {
    const box = container.current;
    const svg = box?.querySelector("svg");
    if (!box || !svg || onSceneReady(svg, frame) || typeof ResizeObserver === "undefined") return;
    // If the first commit had no size, keep its authored still until the
    // frame can truly be displayed. No polling and no idle playback loop.
    const observer = new ResizeObserver(() => {
      if (onSceneReady(svg, frame)) observer.disconnect();
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [frame, onSceneReady]);
  return <div ref={container} style={{ width: "100%", height: "100%" }}>
    <StoryScene story={story} frame={frame} id={story + "-" + instance} />
  </div>;
}
