import api from "@/api"


export const login= async(token)=>{
    try {
        const {data} = await api.post(`/api/v1/login`,{
            token
        })
        return data
    } catch (error) {
       console.log(error) 
    }
}

export const logout= async()=>{
    try {
        const {data} = await api.get(`/api/v1/logout`)
        return data
    } catch (error) {
       console.log(error) 
    }
}

export const me= async()=>{
    try {
        const {data} = await api.get(`/api/v1/me`)
        return data
    } catch (error) {
       console.log(error) 
    }
}