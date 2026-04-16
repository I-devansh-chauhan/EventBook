import React from "react";
import api from "../utils/axios";
export const AuthContext = React.createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = React.useState(null);
    const [loading, setLoading] = React.useState(true);
    
    React.useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser && storedUser !== "undefined") {
            try {
                setUser(JSON.parse(storedUser));
            } catch (error) {
                console.error("Failed to parse user from local storage", error);
                localStorage.removeItem("user");
            }
        }
        setLoading(false);
    }, []);


const login = async(email,password) => {
    try{
        const {data} = await api.post('/auth/login', { email, password });
        setUser(data);
        localStorage.setItem("user",JSON.stringify(data));
        localStorage.setItem("token",data.token);
        return data;
    }
    catch(err){
        console.error("Login failed", err);
        throw err;
    }
    
};
const register = async(name,email,password) => {
    try{
        const {data} = await api.post('/auth/register',{name,email,password});
        setUser(data);
    }
    catch(err){
        console.error("Registration failed",err);
        throw err;
    }
};
    

 const verifyOTP = async (email, otp) => {
    try{
        const {data} = await api.post('/auth/verify-otp', { email, otp });
        setUser(data);
        localStorage.setItem("user",JSON.stringify(data));
        localStorage.setItem("token",data.token);
        return data;
    }
    catch(err){
        console.error("OTP verification failed",err);
        throw err;
    }
};

const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
};

  
  return (
    <AuthContext.Provider value={{ user, loading, login,register, logout, verifyOTP }}>
      {children}
    </AuthContext.Provider>
  );
};





         
