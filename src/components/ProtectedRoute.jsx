import {Navigate,useLocation} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
export default function ProtectedRoute({role,roles,children}){const {user,loading}=useAuth();const l=useLocation();if(loading)return <p className="container py-5">Cargando sesión…</p>;if(!user)return <Navigate to="/login" replace state={{from:l.pathname}}/>;if((role&&user.role!==role)||(roles&&!roles.includes(user.role)))return <Navigate to="/" replace/>;return children;}
