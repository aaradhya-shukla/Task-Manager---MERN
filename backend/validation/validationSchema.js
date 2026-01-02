import joi from "joi";

const userRegisterSchema = joi.object({
  name: joi.string().trim().required(),
  email: joi.string().email().required(),
  password: joi.string().min(6),
});

const userLoginSchema = joi.object({
  email: joi.string().email().required(),
  password: joi.string().required(),
});

const userUpdateSchema = joi.object({
  email: joi.string().email(),
  password: joi.string().min(6),
  name: joi.string()
}).unknown();

export { userLoginSchema,userRegisterSchema, userUpdateSchema };
