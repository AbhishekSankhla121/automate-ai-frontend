

import api from "@/api"


export const createAgent= async({name,knowledgeBase,instructions,tools})=>{
    try {
    
const { data } = await api.post(`/api/v1/agent/create`, {
    name,
    knowledgeBase,
    instructions,
    tools
});
        return data
    } catch (error) {
       console.log(error) 
    }
}

export const getAllAgents= async()=>{
    try {
        const {data} = await api.get(`/api/v1/agent/all`)
        return data
    } catch (error) {
       console.log(error) 
    }
}

export const getAgentbyId= async({id})=>{
    try {
        const {data} = await api.get(`/api/v1/agent/${id}`)
        return data
    } catch (error) {
       console.log(error) 
    }
}

export const deleteAgentbyId= async({id})=>{
    try {
        const {data} = await api.delete(`/api/v1/agent/${id}`)
        return data
    } catch (error) {
       console.log(error) 
    }
}