
import api from "@/api"


export const chat= async({message})=>{
    try {
    
const { data } = await api.post(`/api/v1/chat`, {
    message
});
        return data
    } catch (error) {
       console.log(error) 
       return error
    }
}