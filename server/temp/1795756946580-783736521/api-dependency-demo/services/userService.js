export const userService = {
async getAll(){ return [{id:1,name:"Demo User"}]; },
async getById(id){ return {id,name:"Demo User"}; },
async create(data){ return {id:2,...data}; }
};