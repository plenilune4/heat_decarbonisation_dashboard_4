import Button from '@/components/Button'
import {api} from "@/services/api.service";
import ROUTES from "@/ROUTES";
import {useEffect, useState} from "react";
import {useAuth} from '@/services/authentication.service'
import socket from "../services/socket";

export default function TestPythonBackend() {

    const token = localStorage.getItem("token");

    const [jobId, setJobId] = useState<string>(null)
    const [jobStatus, setJobStatus] = useState<string>("idle");
    const [socketStatus, setSocketStatus] = useState<string>("disconnected");
    const [results, setResults] = useState([]);


    useEffect(() => {
        function handleConnect() {
            console.log("Connected to socket.");
            setSocketStatus("connected");
        }

        function handleDisconnect(reason) {
            console.log("Disconnected from socket:", reason);
            setSocketStatus("disconnected");
        }

        function handleConnectError(error) {
            console.error("Socket connection error:", error.message);
            setSocketStatus("error");
        }

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);
        socket.on("connect_error", handleConnectError);

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
            socket.off("connect_error", handleConnectError);
        };

    }, []);


    // Try to connect to socket.io
    useEffect(() => {
        if (!token) {
            console.log("No authorisation token.")
            return;
        }

        console.log("Connecting to socket with this authorisation: ", token)
        socket.auth = {token};
        socket.connect();

        return () => {
            socket.disconnect();
        };
    }, [token]);


    useEffect(() => {

        function handleJobComplete(data) {
            if (data.jobId !== jobId) return;
            setJobStatus("completed");
            //fetchResults(data.jobId);
        }

        // Here, socket listens for the "jobComplete" message.
        // This message is emitted to socket by the redis subscriber in the backend,
        // which in turn is listening for the "job_complete" message emitted by Python.
        socket.on("jobComplete", handleJobComplete);

        return () => {
            socket.off("jobComplete", handleJobComplete);
        };
    }, [jobId]);


    return (
        <div>
            <Button
                onClick={() => api(ROUTES.app.optimiseDHNlayout,
                    {
                        param1: 1,
                        param2: 20,
                        param3: '30',
                        param4: true,
                    }).then((resp) => {
                    setJobId(resp.data["jobId"]);
                })
                }
            >
            </Button>
            <text>
                Socket status: {socketStatus}<br/>
                Your job ID: {jobId}<br/>
                Status of this job: {jobStatus}<br/>
            </text>
        </div>
    )
}


