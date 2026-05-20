import "./App.css";
import {Editor} from "@monaco-editor/react";
import {MonacoBinding} from "y-monaco";
import {useEffect, useMemo, useRef, useState} from "react";
import * as Y from "yjs";
import {SocketIOProvider} from "y-socket.io";

function App() {
    const editorRef = useRef(null);
    const [username, setUsername] = useState(() => {
        return new URLSearchParams(window.location.search).get("username") || "";
    });
    const [users, setUsers] = useState([]);

    const yDoc = useMemo(() => new Y.Doc(), []); // Y.Doc() is kind of a data structure that stores the code written in editor by client in doc format, it can store multiple file's content from frontend in the form of key-value pair inside the object
    const yText = useMemo(() => yDoc.getText("monaco"), [yDoc]); // this is to get the data of monaco file stored in yDoc

    const handleMount = (editor) => {
        editorRef.current = editor;

        const monacoBinding = new MonacoBinding(
            yText,
            editorRef.current.getModel(),
            new Set([editorRef.current]),
        );
    };

    const handleJoin = (e) => {
        e.preventDefault();
        setUsername(e.target.username.value);
        window.history.pushState({}, "", "?username=" + e.target.username.value);
    };

    useEffect(() => {
        if (username) {
            const provider = new SocketIOProvider(
                "/",
                "monaco",
                yDoc,
                {
                    autoConnect: true,
                },
            ); // This line connects user's editor to server to track changes and broadcast them to rest of the users ( stabilizes connection between user and server)

            provider.awareness.setLocalStateField("user", {username});

            const states = Array.from(provider.awareness.getStates().values());
            setUsers(
                states
                    .filter((state) => state.user && state.user.username)
                    .map((state) => state.user),
            );

            provider.awareness.on("change", () => {
                const states = Array.from(provider.awareness.getStates().values());
                setUsers(
                    states
                        .filter((state) => state.user && state.user.username)
                        .map((state) => state.user),
                );
            });

            function handleBeforeUnload() {
                provider.awareness.setLocalStateField("user", null);
            }

            window.addEventListener("beforeunload", handleBeforeUnload);

            return () => {
                provider.disconnect();
                window.removeEventListener("beforeunload", handleBeforeUnload);
            };
        }
    }, [username]);

    if (!username) {
        return (
            <main className="h-screen w-full bg-gray-950 flex gap-4 p-4 items-center justify-center">
                <form className="flex flex-col gap-4" onSubmit={handleJoin}>
                    <input
                        type="text"
                        placeholder="Enter your name"
                        className="p-2 rounded-lg bg-gray-800 text-white"
                        name="username"
                    />
                    <button className="p-2 rounded-lg bg-amber-50 text-gray-950 fond-bold">
                        Join
                    </button>
                </form>
            </main>
        );
    }

    return (
        <main className="h-screen w-full bg-gray-950 flex gap-4 p-4">
            <aside className="h-full w-1/4 bg-amber-50 rounded-lg">
                <h2 className="text-2xl font-bold p-4 border-b border-gray-300">
                    Users
                </h2>
                <ul className="p-4">
                    {users.map((user, index) => (
                        <li key={index} className="p-2 bg-gray-800 text-white rounded mb-2">
                            {user.username}
                        </li>
                    ))}
                </ul>
            </aside>
            <section className="w-3/4 bg-neutral-800 rounded-lg overflow-hidden">
                <Editor
                    height="100%"
                    defaultLanguage="javascript"
                    defaultValue="// some comment"
                    theme="vs-dark"
                    onMount={handleMount}
                />
            </section>
        </main>
    );
}

export default App;
