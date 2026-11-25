import nodemailer from "nodemailer";
import mailgen from "mailgen";
const sendEmail = async (options) =>
{
   const mailgenerator =  new mailgen({
        theme: "default",
        product: {
            name: "Mailgen",
            link:"https://mailgen.com"
        }
   })
    const mailText = mailgenerator.generatePlaintext(options.mailgenContent)
    const mailHtml = mailgenerator.generate(options.mailgenContent)
    const transporter = nodemailer.createTransport({
      host: process.env.MAIL_TRAP_SMTP_HOST,
      port: process.env.MAIL_TRAP_SMTP_PORT,
      auth: {
        user: process.env.MAIL_TRAP_SMTP_USERNAME,
        pass: process.env.MAIL_TRAP_SMTP_PASS,
      },
    });
    const mail = {
        from: "mail.mailgen@example.com",
        to: options.email,
        subject: options.subject,
        text: mailText,
        html:mailHtml
    }
    try {
        await transporter.sendMail(mail)
    }
    catch (error)
    {
        console.error("Email service failed!,check the MAILTRAP credentials in the .env file");
        console.error("error:", error)
        throw error;
    }
}
const emailverificationMailgenContent = (username, verificationurl) => {
    return {
        body: {
            name: username,
            intro: "Welcome to our App!,we are excited u on board!",
            action: {
                instruction: "To verify your email please click the button",
                button: {
                    color: "rgb(68, 170, 28)",
                    text: "verify email",
                    link: verificationurl
                }
            },
            outro: "Need help?"
        }
    }
}
const forgotPasswordMailgenContent = (username, reseturl) => {
    return {
        body: {
            name: username,
            intro: "You have requested to reset your password.",
            action: {
                instruction: "To reset your password please click the button",
                button: {
                    color: "rgb(68, 170, 28)",
                    text: "Reset Password",
                    link: reseturl
                }
            },
            outro: "Need help?"
        }
    }
    
}
export { emailverificationMailgenContent, forgotPasswordMailgenContent, sendEmail };