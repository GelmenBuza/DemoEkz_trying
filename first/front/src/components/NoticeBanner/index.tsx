import type {Notice} from "../../interfaces/notice.ts";
import * as React from "react";


export default function NoticeBanner({notice, setNotice}: {
    notice: Notice,
    setNotice: React.Dispatch<React.SetStateAction<Notice | null>>
}) {

    return (
        <div className={`notice notice-${notice.type}`}>
            <div className="notice-body">
                <strong>{notice.title}: </strong>
                <span>{notice.message}</span>
            </div>
            <button
                type="button"
                className="btn"
                onClick={() => setNotice(null)}
            >
                Закрыть
            </button>
        </div>
    )
}