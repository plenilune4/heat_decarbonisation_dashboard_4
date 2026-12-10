import Button from '@/components/Button';
import {api} from "@/services/api.service";
import ROUTES from "@/ROUTES";
import {useEffect, useState} from "react";
import {useAuth} from '@/services/authentication.service'
import socket from "../services/socket";

export default function TestPythonBackend() {

    const [jobId, setJobId] = useState<string | null>(null);
    const [jobStatus, setJobStatus] = useState("idle");
    const [socketStatus, setSocketStatus] = useState("disconnected");

    // Register Socket.IO event listeners
    useEffect(() => {

        function handleConnect() {
            console.log("Connected to Socket.IO:", socket.id);
            setSocketStatus("connected");
        }

        function handleDisconnect(reason: string) {
            console.log("Disconnected from Socket.IO:", reason);
            setSocketStatus("disconnected");
        }

        function handleConnectError(error: Error) {
            console.error("Socket connection failed:", error.message);
            setSocketStatus("error");
        }

        socket.on("connect", handleConnect);
        socket.on("disconnect", handleDisconnect);
        socket.on("connect_error", handleConnectError);

        // Account for an existing connection
        if (socket.connected) {
            setSocketStatus("connected");
        }

        return () => {
            socket.off("connect", handleConnect);
            socket.off("disconnect", handleDisconnect);
            socket.off("connect_error", handleConnectError);
        };

    }, []);

    const rawtoken = localStorage.getItem("token");

    // Establish Socket.IO connection
    useEffect(() => {
        const token = JSON.parse(rawtoken)

        if (!token) {
            console.log("No authorisation token.");
            return;
        }

        console.log("Attempting Socket.IO connection...");

        console.log("token looks like...")
        console.log(typeof (token))
        console.log(token)

        let accessToken = token["accessToken"]

        console.log("accessToken looks like ", accessToken)

        socket.auth = {token: accessToken};
        socket.connect();

        // This is the optional cleanup mechanism for effects. Every effect may return a function that cleans up after it:
        return () => {
            console.log("cleanup: disconnecting socket")
            socket.disconnect();
        };

    }, [rawtoken]);

    // Listen for completed optimisation jobs
    useEffect(() => {

        function handleJobComplete(data: { jobId: string }) {

            console.log("Received job completion:", data);

            if (data.jobId !== jobId) return;

            setJobStatus("completed");

            // Retrieve results from MongoDB via Express
            // fetchResults(data.jobId);
        }

        socket.on("jobComplete", handleJobComplete);

        return () => {
            socket.off("jobComplete", handleJobComplete);
        };

    }, [jobId]);

    // Submit optimisation
    async function runOptimisation() {
        setJobStatus("queued");
        try {
            const resp = await api(
                ROUTES.app.optimiseDHNlayout,
                {
                    param1: 1,
                    param2: 20,
                    param3: '30',
                    param4: true
                }
            );
            // @ts-ignore
            setJobId(resp.data.jobId);
            //@ts-ignore
            console.log("Submitted job:", resp.data.jobId);
        } catch (error) {
            console.error("Optimisation submission failed:", error);
            setJobStatus("failed");
        }
    }

    return (
        <div>
            <Button onClick={runOptimisation}>
                Run optimisation
            </Button>
            <p>Socket status: {socketStatus}</p>
            <p>Socket ID: {socket.id || "Not connected"}</p>
            <p>Your job ID: {jobId || "None"}</p>
            <p>Status of this job: {jobStatus}</p>
        </div>
    );
}
