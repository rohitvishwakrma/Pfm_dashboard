import { useState } from "react";
import API from "../services/api";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export default function Register() {

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleRegister = async () => {
    try {
      await API.post("/auth/register", { name, email, password });
      toast.success("Registration successful! Please login.");
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.error || "Registration failed";
      if (msg.toLowerCase().includes("already exists")) {
        toast.error("User already exists. Please login.");
        setTimeout(() => navigate("/login"), 1200);
      } else {
        toast.error(msg);
      }
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">

      <div className="bg-white p-6 rounded shadow w-80">

        <h2 className="text-xl font-bold mb-4">Register</h2>

        <input 
          placeholder="Name"
          onChange={e=>setName(e.target.value)}
          className="border p-2 w-full mb-3"
        />

        <input 
          placeholder="Email"
          onChange={e=>setEmail(e.target.value)}
          className="border p-2 w-full mb-3"
        />

        <input 
          type="password"
          placeholder="Password"
          onChange={e=>setPassword(e.target.value)}
          className="border p-2 w-full mb-3"
        />

        <button 
          onClick={handleRegister}
          className="bg-green-500 text-white w-full p-2 rounded"
        >
          Register
        </button>

        <div className="mt-4 text-center">
          <span className="text-gray-600">Already have an account?</span>
          <button
            className="ml-2 text-blue-600 hover:underline"
            onClick={() => navigate("/login")}
          >
            Login
          </button>
        </div>
      </div>

    </div>
  );
}