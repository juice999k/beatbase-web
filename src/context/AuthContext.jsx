import {createContext,useContext,useState,useEffect,useCallback,useMemo} from 'react';
import {authenticate,registerUser,getCurrentUser,endSession} from '../data/api';
const Context=createContext(null);
export function AuthProvider({children,initialUser}){
 const [user,setUser]=useState(initialUser??null);const [loading,setLoading]=useState(initialUser===undefined);
 useEffect(()=>{if(initialUser!==undefined)return;let active=true;getCurrentUser().then(u=>{if(active)setUser(u);}).catch(()=>{if(active)setUser(null);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[initialUser]);
 const login=useCallback(async(email,password)=>{const u=await authenticate(email,password);setUser(u);return u;},[]);
 const register=useCallback(async(data)=>{const u=await registerUser(data);setUser(u);return u;},[]);
 const logout=useCallback(async()=>{try{await endSession();}finally{setUser(null);}},[]);
 const value=useMemo(()=>({user,loading,isAdmin:user?.role==='Admin',isStaff:['Admin','Vendedor'].includes(user?.role),login,register,logout}),[user,loading,login,register,logout]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useAuth(){const c=useContext(Context);if(!c)throw new Error('AuthProvider es obligatorio.');return c;}
