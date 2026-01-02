import joi from 'joi';

const validateRequest = (schema, type = 'body') => {
    return (req, res, next) => {
        const data = req[type];
        const {error, value} = schema.validate(data, {
            abortEarly: false, // collect all errors
            stripUnknown: true // optional: remove unknown keys
        });

        if(error) {
           return res.status(400).json({
                success: false,
                message: 'Validation error',
                error: error.details.map(d => d.message)
            })
        }
        next();
    }
}

export default validateRequest;