import validator from "validator";

const validateSignup = (req) => {
  if (!req?.firstName) {
    throw new Error("First name is required.");
  } else if (!validator.isEmail(req?.emailId)) {
    throw new Error("Please enter a valid email.");
  } else if (!validator.isStrongPassword(req?.password)) {
    throw new Error("Please enter a strong password.");
  }
};

const validateLogin = (req) => {
  if (!req.emailId) {
    throw new Error("Email is reuired.");
  } else if (!validator.isEmail(req?.emailId)) {
    throw new Error("Please enter a valid email.");
  } else if (!req?.password) {
    throw new Error("Password is required.");
  }
};

const validateProfileEdit = (req) => {
  if(req.body.firstName.length < 4) return false
  const allowedEditFields = [
    "firstName",
    "lastName",
    "age",
    "gender",
    "bioDescription",
    "skills",
    "photoUrl",
  ];

  const isAllowed = Object.keys(req.body).every((field) =>
    allowedEditFields.includes(field),
  );

  return isAllowed ? true : false;
};

export { validateSignup, validateLogin, validateProfileEdit };
