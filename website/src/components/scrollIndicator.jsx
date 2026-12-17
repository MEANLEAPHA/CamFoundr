import { useEffect, useRef } from "react";
import "./scrollIndicator.css";

export default function ScrollIndicator() {
    const trackRef = useRef(null);
    const thumbRef = useRef(null);
    const dragRef = useRef(null);

    useEffect(() => {
        const track = trackRef.current;
        const thumb = thumbRef.current;
        const scroller = document.scrollingElement;

        if (!track || !thumb || !scroller) return;

        let frameId = 0;
        let ticking = false;

        const update = () => {
            const { scrollTop, scrollHeight, clientHeight } = scroller;
            const trackHeight = track.clientHeight;
            const maxScroll = scrollHeight - clientHeight;

            if (maxScroll <= 0 || trackHeight <= 0) {
                track.style.opacity = "0";
                track.style.pointerEvents = "none";
                return;
            }

            track.style.opacity = "1";
            track.style.pointerEvents = "auto";
            const thumbHeight = Math.min(
                trackHeight,
                Math.max(32, (clientHeight / scrollHeight) * trackHeight)
            );
            const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
            const thumbY = progress * (trackHeight - thumbHeight);

            thumb.style.height = `${thumbHeight}px`;
            thumb.style.transform = `translateY(${thumbY}px)`;
        };

        const scheduleUpdate = () => {
            if (ticking) return;

            ticking = true;
            frameId = requestAnimationFrame(() => {
                update();
                ticking = false;
                frameId = 0;
            });
        };

        window.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);

        const resizeObserver = typeof ResizeObserver !== "undefined"
            ? new ResizeObserver(scheduleUpdate)
            : null;

        resizeObserver?.observe(document.body);
        resizeObserver?.observe(document.documentElement);
        update();

        return () => {
            window.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
            resizeObserver?.disconnect();
            if (frameId) cancelAnimationFrame(frameId);
        };
    }, []);

    const scrollFromPointer = (event, grabOffset) => {
        const track = trackRef.current;
        const thumb = thumbRef.current;
        const scroller = document.scrollingElement;
        if (!track || !thumb || !scroller) return;

        const maxScroll = scroller.scrollHeight - scroller.clientHeight;
        const maxThumbY = track.clientHeight - thumb.clientHeight;
        if (maxScroll <= 0 || maxThumbY <= 0) return;

        const trackTop = track.getBoundingClientRect().top;
        const thumbY = Math.min(
            maxThumbY,
            Math.max(0, event.clientY - trackTop - grabOffset)
        );
        scroller.scrollTop = (thumbY / maxThumbY) * maxScroll;
    };

    const handlePointerDown = (event) => {
        if (event.button !== 0) return;

        const track = trackRef.current;
        const thumb = thumbRef.current;
        if (!track || !thumb) return;

        const isThumb = event.target === thumb;
        const thumbRect = thumb.getBoundingClientRect();
        const grabOffset = isThumb
            ? event.clientY - thumbRect.top
            : thumbRect.height / 2;

        dragRef.current = { pointerId: event.pointerId, grabOffset };
        track.classList.add("is-dragging");
        track.setPointerCapture(event.pointerId);
        event.preventDefault();

        if (!isThumb) scrollFromPointer(event, grabOffset);
    };

    const handlePointerMove = (event) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== event.pointerId) return;
        scrollFromPointer(event, drag.grabOffset);
    };

    const handlePointerEnd = (event) => {
        if (dragRef.current?.pointerId === event.pointerId) {
            dragRef.current = null;
            trackRef.current?.classList.remove("is-dragging");
        }
    };

    return (
        <div
            className="scroll-track"
            aria-hidden="true"
            ref={trackRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onLostPointerCapture={handlePointerEnd}
        >
            <div className="scroll-thumb" ref={thumbRef} />
        </div>
    );
}
