export default function BtnWithAttention({flag, attention, setAttention, callBack, text}: {
    flag: boolean;
    attention: boolean;
    setAttention: (attention: boolean) => void;
    callBack: () => void;
    text: string;
}) {
    return (
        <div style={{display: "flex", gap: "8px", marginBottom: "12px"}}>
            {flag &&
                (attention ? (
                    <div style={{display: "flex", gap: "8px", flexDirection: "column", alignItems: "center"}}>
                        <p style={{color: "var(--danger)", margin: 0}}>
                            Данное действие не обратимо, вы уверены?
                        </p>
                        <div style={{display: "flex", gap: "8px"}}>
                            <button className="btn btn-danger" onClick={callBack}>Да</button>
                            <button className="btn btn-danger" onClick={() => setAttention(false)}>Нет
                            </button>
                        </div>
                    </div>
                ) : (
                    <button className="btn btn-danger" onClick={() => setAttention(true)}>
                        {text}
                    </button>
                ))}
        </div>
    )
};