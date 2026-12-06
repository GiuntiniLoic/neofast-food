import { useEffect, useState } from "react";
import { SignalIcon, WifiIcon, BatteryIcon } from "../icons/PhoneIcons.jsx";
import "./TimeBatteryHeader.css";

function formatTime(date) {
    return date.toLocaleTimeString("fr-FR", { hour: "numeric", minute: "2-digit" });
}

/**
 * Phone status bar (Figma « Smartphone / Barre d'état »): live clock,
 * signal, wifi and battery. `tone="light"` = white content, for red headers.
 */
export default function TimeBatteryHeader({ tone = "dark" }) {
    const [time, setTime] = useState(() => formatTime(new Date()));
    const [battery, setBattery] = useState(83);

    // Clock: refresh every second, and clean up the interval when the component unmounts
    useEffect(() => {
        const id = setInterval(() => setTime(formatTime(new Date())), 1000);
        return () => clearInterval(id);
    }, []);

    // Battery: real value where the browser supports it (Chrome/Edge), otherwise 83 %
    useEffect(() => {
        if (!navigator.getBattery) return;
        let batteryManager;
        const update = () => setBattery(Math.round(batteryManager.level * 100));
        navigator.getBattery().then((b) => {
            batteryManager = b;
            update();
            b.addEventListener("levelchange", update);
        });
        return () => batteryManager?.removeEventListener("levelchange", update);
    }, []);

    return (
        <div id="tb_header" className={`tb-header tb-header--${tone}`}>
            <div className="realtime_clock">{time}</div>
            <div className="tb-header__icons" aria-label={`Batterie ${battery} %`}>
                <SignalIcon />
                <WifiIcon />
                <BatteryIcon level={battery} />
            </div>
        </div>
    );
}
