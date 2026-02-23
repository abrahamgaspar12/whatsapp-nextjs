const codigos = {};

function esNumeroValido(numero) {
    return /^\d{8,15}$/.test(numero);
}

function generarCodigo() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req) {
    const body = await req.json();
    console.log("Mensaje recibido:", JSON.stringify(body, null, 2));

    const message =
        body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    if (!message) {
        return new Response("EVENT_RECEIVED", { status: 200 });
    }

    const from = message.from;
    const text = message.text?.body?.toLowerCase();

    if (text?.startsWith("registrar")) {
        const numero = text.split(" ")[1];

        if (!esNumeroValido(numero)) {
            await enviarMensaje(from, " Número inválido. Usa formato solo números, ejemplo: 50255939827");
            return new Response("OK", { status: 200 });
        }

        const codigo = generarCodigo();
        codigos[numero] = codigo;

        console.log("Código generado para", numero, ":", codigo);

        await enviarMensaje(numero, ` Tu código de verificación es: ${codigo}`);

        await enviarMensaje(from, "Código enviado correctamente.");
    }

    return new Response("EVENT_RECEIVED", { status: 200 });
}

async function enviarMensaje(to, texto) {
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
                to: to,
                type: "text",
                text: { body: texto },
            }),
        }
    );
}