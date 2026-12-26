import { Routes, Route } from "react-router-dom";
import Login from "./pages/login";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<h1>Welcome to Automate AI</h1>} />
      <Route path="/login" element={<Login />} />
    </Routes>
  );
}