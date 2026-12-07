export const LOW_STOCK_THRESHOLD=10;
const KEY='beatbase_fullstack_tokens';
export const storedSession=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null');}catch{return null;}};
function saveSession(s){localStorage.setItem(KEY,JSON.stringify(s));}
let refreshing;
async function decode(r){const data=await r.json().catch(()=>({message:'El servidor no respondió con JSON.'}));if(!r.ok)throw new Error(data.message||'No se pudo completar la operación.');return data;}
export async function request(path,method='GET',data,retry=true){
 const tokens=storedSession();const publicAuth=['/auth/login','/auth/register','/auth/refresh'].includes(path);
 let r;try{r=await fetch(`/api/v1${path}`,{method,headers:{'Content-Type':'application/json',...(!publicAuth&&tokens?.accessToken?{Authorization:`Bearer ${tokens.accessToken}`}:{})},...(data===undefined?{}:{body:JSON.stringify(data)})});}
 catch{throw new Error('No se pudo conectar al backend Spring Boot. Comprueba que esté encendido en el puerto 8080.');}
 if(r.status===401&&retry&&!publicAuth&&tokens?.refreshToken){
  try{refreshing??=fetch('/api/v1/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken:tokens.refreshToken})}).then(decode).then(saveSession).finally(()=>{refreshing=null;});await refreshing;return request(path,method,data,false);}
  catch{localStorage.removeItem(KEY);throw new Error('La sesión expiró. Vuelve a ingresar.');}
 }
 return decode(r);
}
export const getProducts=()=>request('/products');
export const getProductById=id=>request(`/products/${encodeURIComponent(id)}`);
export const getCategories=()=>request('/categories');
export const createProduct=data=>request('/products','POST',data);
export const updateProduct=(id,data)=>request(`/products/${encodeURIComponent(id)}`,'PUT',data);
export const deleteProduct=id=>request(`/products/${encodeURIComponent(id)}`,'DELETE');
export const getOrders=()=>request('/orders');
export const getOrderById=id=>request(`/orders/${encodeURIComponent(id)}`);
export const createOrder=data=>request('/orders','POST',data);
export const getUsers=()=>request('/users');
export const createUser=data=>request('/users','POST',data);
export const updateUser=(id,data)=>request(`/users/${encodeURIComponent(id)}`,'PUT',data);
export const deleteUser=id=>request(`/users/${encodeURIComponent(id)}`,'DELETE');
export const getUserById=id=>request(`/users/${encodeURIComponent(id)}`);
export const getCurrentUser=()=>storedSession()?request('/auth/me'):Promise.resolve(null);
export const sendContact=data=>request('/contact','POST',data);
async function login(action,data){const r=await request('/auth/'+action,'POST',data);saveSession(r);return r.user;}
export const authenticate=(email,password)=>login('login',{email,password});
export const registerUser=data=>login('register',data);
export async function endSession(){const token=storedSession()?.refreshToken;try{if(token)await request('/auth/logout','POST',{refreshToken:token});}finally{localStorage.removeItem(KEY);}}
export async function simulatePayment({email='',total=0}={}){return email.includes('+fail')?{ok:false,message:'Pago de demostración rechazado. No se cobra dinero.'}:{ok:true,amount:total};}
