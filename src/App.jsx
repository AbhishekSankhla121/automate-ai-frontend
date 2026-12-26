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

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await me();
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
      <Route
        path="/"
        element={userData ? <Home /> : <Navigate to={"/login"} />}
      />
      <Route
        path="/agents"
        element={userData ? <Agent /> : <Navigate to={"/login"} />}
      />
      <Route
        path="/integrations"
        element={userData ? <Integration /> : <Navigate to={"/login"} />}
      />
      <Route
        path="/agents/new"
        element={userData ? <CreateAgent /> : <Navigate to={"/login"} />}
      />
      <Route
        path="/login"
        element={userData ? <Navigate to={"/"} /> : <Login />}
      />
    </Routes>
  );
}
