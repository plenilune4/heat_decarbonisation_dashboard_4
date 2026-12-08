import Button from '@/components/Button'
import {api} from "@/services/api.service";
import ROUTES from "@/ROUTES";
import {useEffect, useState} from "react";
import socket from "../services/socket";

export default function TestPythonBackend() {

    const token = localStorage.getItem("token");

    const [apiResponse, setApiResponse] = useState(null)

    // Try to connect to socket.io
    useEffect(() => {
        if (!token) return;
        socket.auth = {token};
        socket.connect();
        return () => {
            socket.disconnect();
        };
    }, [token]);


    return (
        <div>
            <Button
                onClick={() => api(ROUTES.app.optimiseDHNlayout,
                    {
                        param1: 1,
                        param2: 20,
                        param3: '30',
                        param4: true,
                    }).then((data) => {
                    setApiResponse(data);
                    console.log("api response", data)
                })
                }
            >
            </Button>
            {apiResponse}
        </div>
    )
}


function App() {


    return (
        // Your application components
        <div>
            My optimisation application
        </div>
    );
}

