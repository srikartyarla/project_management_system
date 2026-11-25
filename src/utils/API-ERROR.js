class Apierror extends Error{
    constructor(statuscode, errors=[],stack="", message = "Something went error") {
        super(message)
        this.statuscode = statuscode
        this.message = message
        this.errors = errors
        if (stack)
        {
            this.stack = stack
        } else {
            Error.captureStackTrace(this,this.constructor)
        }
    }
}
export { Apierror };