import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/login";
import { useEffect } from "react";
import { me } from "./features/auth";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "./redux/userSlice";
import Home from "./pages/Home";
import Agent from "./pages/Agent";
import { Integration } from "./pages/Integration";
import { CreateAgent } from "./pages/CreateAgent";
import { chat } from "./features/chat";

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await me();
        const abc = await chat({ message: "hello" });
        dispatch(setUserData(data));
      } catch (error) {
        console.log(error);
      }
    };
    fetch();
  }, []);

  const { userData } = useSelector((state) => state.user);
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/agents" element={<Agent />} />
      <Route path="/integrations" element={<Integration />} />
      <Route path="/agents/new" element={<CreateAgent />} />
      <Route
        path="/login"
        element={userData ? <Navigate to={"/"} /> : <Login />}
      />
    </Routes>
  );
}
