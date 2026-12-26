import api from "@/api"


export const login= async(token)=>{
    try {
        const {data} = await api.post(`/api/v1/login`,{
            token
        })
        console.log(data)
        return data
    } catch (error) {
       console.log(error) 
    }
}

export const logout= async()=>{
    try {
        const {data} = await api.get(`/api/v1/logut`)
        console.log(data)
        return data
    } catch (error) {
       console.log(error) 
    }
}

export const me= async()=>{
    try {
        const {data} = await api.get(`/api/v1/me`)
        console.log(data)
        return data
    } catch (error) {
       console.log(error) 
    }
}