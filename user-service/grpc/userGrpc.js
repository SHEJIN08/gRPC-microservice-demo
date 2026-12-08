const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

const User = require("../models/User");

const packageDefinition = protoLoader.loadSync(
    path.join(__dirname, "../../shared/protos/user.proto")
);

const proto = grpc.loadPackageDefinition(packageDefinition).user;

async function getUser(call, callback) {
    try {
        const user = await User.findById(call.request.id);

        if (!user) {
            return callback({
                code: grpc.status.NOT_FOUND,
                message: "User not found"
            });
        }

        callback(null, {
            id: user._id.toString(),
            name: user.name,
            email: user.email
        });

    } catch (error) {
        callback({
            code: grpc.status.INTERNAL,
            message: "Something went wrong"
        });
    }
}

// GetMe method
async function getMe(call, callback) {
    try {
        const user = await User.findById(call.request.userId);

        if (!user) {
            return callback({
                code: grpc.status.NOT_FOUND,
                message: "User not found"
            });
        }

        callback(null, {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        });

    } catch (error) {
        callback({
            code: grpc.status.INTERNAL,
            message: "Something went wrong"
        });
    }
}

const startGrpcServer = () => {
    const grpcServer = new grpc.Server();

    grpcServer.addService(proto.UserService.service, {
        GetUser: getUser,
        GetMe: getMe
    });

    grpcServer.bindAsync(
        "0.0.0.0:50051",
        grpc.ServerCredentials.createInsecure(),
        (error) => {
            if (error) {
                console.error("gRPC error:", error);
                process.exit(1);
            }

            console.log("User gRPC server running on port 50051");
        }
    );
};

module.exports = startGrpcServer;