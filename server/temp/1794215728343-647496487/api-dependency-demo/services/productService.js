export const productService = {
async getAll(){ return [{id:1,name:"Demo Product"}]; },
async getById(id){ return {id,name:"Demo Product"}; }
};