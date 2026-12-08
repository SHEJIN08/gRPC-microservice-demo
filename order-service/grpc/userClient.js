const grpc = require("@grpc/grpc-js");
const protoLoader = require("@grpc/proto-loader");
const path = require("path");

const packageDefinition = protoLoader.loadSync(
    path.join(__dirname, "../../shared/protos/user.proto")
);

const proto = grpc.loadPackageDefinition(packageDefinition).user;

const userClient = new proto.UserService(
    process.env.USER_SERVICE_GRPC_URL,
    grpc.credentials.createInsecure()
);

// Verify user through User Service
function getUser(userId) {
    return new Promise((resolve, reject) => {
        userClient.GetUser(
            { id: userId },
            {
                deadline: new Date(Date.now() + 5000)
            },
            (error, user) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(user);
                }
            }
        );
    });
}

// Verify actual role through User Service
function getCurrentUser(userId) {
    return new Promise((resolve, reject) => {
        userClient.GetMe(
            { userId },
            {
                deadline: new Date(Date.now() + 5000)
            },
            (error, user) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(user);
                }
            }
        );
    });
}

module.exports = {
    getUser,
    getCurrentUser
};