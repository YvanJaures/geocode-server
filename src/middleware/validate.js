export function verifyKey(req, res, next) {

    const role = req.headers.access_key;

    if(role !== process.env.ACCESS_KEY){
        return res.status(401).json({
            message: "Accès refusé! Vous ne disposez pas de la bonne clé."
        });
    }

    next();
}