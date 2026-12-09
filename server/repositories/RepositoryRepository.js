
import { Repository } from "../models/Repository.js";

class RepositoryRepository {

    async create(data) {
        return await Repository.create(data);
    }

    async findById(id) {
        return await Repository.findById(id);
    }

    async findByProject(projectId) {
        return await Repository.find({
            project: projectId,
        });
    }

    async findByOwner(ownerId) {
        return await Repository.find({
            owner: ownerId,
        });
    }

    async update(id, data) {
        return await Repository.findByIdAndUpdate(
            id,
            {
                $set: data,
            },
            {
                new: true,
                runValidators: true,
            }
        );
    }

    async delete(id) {
        return await Repository.findByIdAndDelete(id);
    }

}

export default new RepositoryRepository();
