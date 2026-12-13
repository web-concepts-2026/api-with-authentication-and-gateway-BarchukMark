import jwt from 'jsonwebtoken'

export function genJWT(login) {
    const payload = {
        login: login
    };

    const token = jwt.sign(payload,process.env.SECRET,{expiresIn: '15m'});

    return token;
}
export function isTokenValid(token) {
    jwt.verify(token, process.env.SECRET)
}