import mongoose from "mongoose";
import dns from "node:dns";
// "The DNS resolver/path that Node was using was refusing its SRV query, so we configured Node to use public DNS resolvers."
// querySrv = Node was trying to perform an SRV DNS lookup.
// ECONNREFUSED = the DNS request was refused.
// 8.8.8.8->google public DNS  1.1.1.1 → Cloudflare public DNS
dns.setServers(["8.8.8.8", "1.1.1.1"]);
const connectdb = async () =>
{
    try {
        await mongoose.connect(process.env.MONGODB);
        console.log("✅MONGODB connected")
    }
    catch (error)
    {
        console.error("❌Mongodb connection error:",error);
        process.exit(1);
    }
}
export default connectdb;
