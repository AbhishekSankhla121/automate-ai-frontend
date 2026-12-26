import React from "react";
import { Button } from "./components/ui/button";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./pages/login";

export default function App(){
  return <>

   <Routes>
    <Route path="/" element={<App/>}/>
    <Route path="/login" element={<Login/>}/>
   </Routes>
  </>
}