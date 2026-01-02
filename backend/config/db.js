import mongoose from 'mongoose';

const connectDb = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to mongodb: ", conn.connection.host);
    } catch (error) {
        console.error("error occured while connecting to mongodb:", error);
        process.exit(1);
    }
}

export default connectDb;