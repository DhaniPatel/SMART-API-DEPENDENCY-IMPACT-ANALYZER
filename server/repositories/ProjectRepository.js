import Project from "../models/Project.js";

class ProjectRepository {

    async create(data){
        return await Project.create(data);
    }

    async findAllByOwner(owner){
        return await Project.find({owner}).sort({createdAt:-1});
    }

    async findById(id){
        return await Project.findById(id);
    }

    async update(id,data){
        return await Project.findByIdAndUpdate(
            id,
            data,
            {new:true}
        );
    }

    async delete(id){
        return await Project.findByIdAndDelete(id);
    }

}

export default new ProjectRepository();