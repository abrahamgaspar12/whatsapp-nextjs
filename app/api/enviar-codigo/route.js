function esNumeroValido(numero) {
    return /^\d{8,15}$/.test(numero);
}

function generarCodigo() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req) {
    const body = await req.json();
    const numero = body.numero;

    if (!esNumeroValido(numero)) {
        return Response.json({ error: "Número inválido" }, { status: 400 });
    }

    const codigo = generarCodigo();

    console.log("Código generado:", codigo);

    await fetch(
        `https://graph.facebook.com/v22.0/${process.env.PHONE_NUMBER_ID}/messages`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.META_ACCESS_TOKEN}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                messaging_product: "whatsapp",
                to: numero,
                type: "text",
                text: {
                    body: `Tu código de verificación es: ${codigo}`,
                },
            }),
        }
    );

    return Response.json({
        success: true,
        codigo_generado: codigo,
    });
}