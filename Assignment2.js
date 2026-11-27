// Part 1: Node.js Core Modules
const path = require("path");
const fs = require("fs");
const os = require("os");
const zlib = require("zlib");
const { pipeline } = require("stream");
const EventEmitter = require("events");
const http = require("http");

// Q1. 
function logPathAndDir() {
  console.log({ File: __filename, Dir: __dirname });
}
logPathAndDir();

// Q2.
function getFileName(filePath) {
  return path.basename(filePath);
}
console.log(getFileName("/user/files/report.pdf"));

// Q3.
function makePath(obj) {
  return path.format(obj);
}
console.log(makePath({ dir: "/folder", name: "app", ext: ".js" }));

// Q4. 
function getExt(filePath) {
  return path.extname(filePath);
}
console.log(getExt("/docs/readme.md"));

// Q5.
function parseMyPath(filePath) {
  const info = path.parse(filePath);
  return { Name: info.name, Ext: info.ext };
}
console.log(parseMyPath("/home/app/main.js"));

// Q6.
function checkAbsolute(filePath) {
  return path.isAbsolute(filePath);
}
console.log(checkAbsolute("/user/file.txt"));

// Q7.
function joinParts(...parts) {
  return path.join(...parts);
}
console.log(joinParts("src", "components", "App.js"));

// Q8.
function resolveMyPath(relPath) {
  return path.resolve(relPath);
}
console.log(resolveMyPath("./index.js"));

// Q9.
function joinTwoPaths(p1, p2) {
  return path.join(p1, p2);
}
console.log(joinTwoPaths("/folder1", "folder2/file.txt"));

// Q10.
function deleteMyFile(filePath) {
  fs.unlink(filePath, (err) => {
    if (err) {
      console.log(err.message);
      return;
    }
    const name = path.basename(filePath);
    console.log(`The ${name} is deleted.`);
  });
}
// deleteMyFile("/path/to/file.txt");

// Q11.
function createFolderSync(folderPath) {
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
  return "Success";
}

// Q12.
const emitter = new EventEmitter();
emitter.on("start", () => {
  console.log("Welcome event triggered!");
});
emitter.emit("start");

// Q13.
emitter.on("login", (username) => {
  console.log(`User logged in: ${username}`);
});
emitter.emit("login", "Ahmed");

// Q14.
function readNotesSync(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  console.log(`the file content => "${content}"`);
}

// Q15.
function writeAsyncFile(filePath, content) {
  fs.writeFile(filePath, content, (err) => {
    if (err) {
      console.log(err.message);
    }
  });
}


// Q16.
function checkExists(targetPath) {
  return fs.existsSync(targetPath);
}


// Q17.
function getSystemInfo() {
  return { Platform: os.platform(), Arch: os.arch() };
}
console.log(getSystemInfo());

// Q18.
function readInChunks(filePath) {
  const readStream = fs.createReadStream(filePath, { encoding: "utf8" });
  readStream.on("data", (chunk) => {
    console.log(chunk);
  });
}


// Q19.
function copyWithStreams(src, dest) {
  const readStream = fs.createReadStream(src);
  const writeStream = fs.createWriteStream(dest);

  readStream.pipe(writeStream);
  writeStream.on("finish", () => {
    console.log("File copied using streams");
  });
}

// Q20. 
function compressFile(src, dest) {
  const readStream = fs.createReadStream(src);
  const gzip = zlib.createGzip();
  const writeStream = fs.createWriteStream(dest);

  pipeline(readStream, gzip, writeStream, (err) => {
    if (err) {
      console.log("Error:", err.message);
    }
  });
}


// Part 2: Simple CRUD Operations Using HTTP

const usersFile = path.join(__dirname, "users.json");

function readUsers() {
  if (!fs.existsSync(usersFile)) {
    fs.writeFileSync(usersFile, JSON.stringify([]));
  }
  const data = fs.readFileSync(usersFile, "utf8");
  return JSON.parse(data || "[]");
}

function writeUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

const server = http.createServer((req, res) => {
  const { method, url } = req;
  res.setHeader("Content-Type", "application/json");

  // 1) POST /user - Add new user
  if (method === "POST" && url === "/user") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const newUser = JSON.parse(body);
      const users = readUsers();

      const emailExists = users.find((u) => u.email === newUser.email);
      if (emailExists) {
        res.statusCode = 409;
        return res.end(JSON.stringify({ message: "Email already exists." }));
      }

      const nextId = users.length > 0 ? users[users.length - 1].id + 1 : 1;
      const userToSave = {
        id: nextId,
        name: newUser.name,
        age: newUser.age,
        email: newUser.email,
      };

      users.push(userToSave);
      writeUsers(users);

      res.statusCode = 201;
      res.end(JSON.stringify({ message: "User added successfully." }));
    });
  }

  // 2) PATCH /user/:id - Update user by ID
  else if (method === "PATCH" && url.startsWith("/user/")) {
    const id = Number(url.split("/")[2]);
    let body = "";

    req.on("data", (chunk) => {
      body += chunk.toString();
    });

    req.on("end", () => {
      const updates = JSON.parse(body);
      const users = readUsers();
      const index = users.findIndex((u) => u.id === id);

      if (index === -1) {
        res.statusCode = 404;
        return res.end(JSON.stringify({ message: "User ID not found." }));
      }

      if (updates.name !== undefined) users[index].name = updates.name;
      if (updates.age !== undefined) users[index].age = updates.age;
      if (updates.email !== undefined) users[index].email = updates.email;

      writeUsers(users);
      res.statusCode = 200;
      res.end(JSON.stringify({ message: "User age updated successfully." }));
    });
  }

  // 3) DELETE /user/:id - Delete user by ID
  else if (method === "DELETE" && url.startsWith("/user/")) {
    const id = Number(url.split("/")[2]);
    const users = readUsers();
    const index = users.findIndex((u) => u.id === id);

    if (index === -1) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "User ID not found." }));
    }

    users.splice(index, 1);
    writeUsers(users);
    res.statusCode = 200;
    res.end(JSON.stringify({ message: "User deleted successfully." }));
  }

  // 4) GET /user - Get all users
  else if (method === "GET" && url === "/user") {
    const users = readUsers();
    res.statusCode = 200;
    res.end(JSON.stringify(users));
  }

  // 5) GET /user/:id - Get user by ID
  else if (method === "GET" && url.startsWith("/user/")) {
    const id = Number(url.split("/")[2]);
    const users = readUsers();
    const user = users.find((u) => u.id === id);

    if (!user) {
      res.statusCode = 404;
      return res.end(JSON.stringify({ message: "User not found." }));
    }

    res.statusCode = 200;
    res.end(JSON.stringify(user));
  }

  // Not found route
  else {
    res.statusCode = 404;
    res.end(JSON.stringify({ message: "Route not found." }));
  }
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});