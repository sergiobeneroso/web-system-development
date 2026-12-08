let users = [];

const generateId = () => {
  if (users.length === 0) {
    return 1;
  }
  const maxId = Math.max(...users.map((u) => u.id));
  return maxId + 1;
};

const getUserByUsername = async (username) => {
  return users.find((user) => user.username === username) || null;
};

const getUserById = async (id) => {
  return users.find((user) => user.id === id) || null;
};

const createUser = async (user) => {
  const newUser = {
    id: generateId(),
    username: user.username,
    passwordHash: user.passwordHash,
  };
  users = users.concat(newUser);
  return newUser;
};

export default { getUserByUsername, getUserById, createUser };
