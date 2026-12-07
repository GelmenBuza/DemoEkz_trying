import * as React from "react";

export interface LoginPage {
    handleBack: () => void,
    handleLogin: (event: React.SubmitEvent<HTMLFormElement>) => void,
    loginInput: string,
    setLoginInput: React.Dispatch<React.SetStateAction<string>>,
    loginError: string | null,
}