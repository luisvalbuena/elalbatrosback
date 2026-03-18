import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export const draftNewsWithAI = async (cable) => {
  try {
    // Usamos el modelo Llama 3.3 70B Versatile (el más robusto de Groq)
    const modelName = "llama-3.1-8b-instant"; 

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "Eres el redactor jefe de 'El Albatros', un diario de Valladolid. Tu objetivo es convertir cables de agencia en crónicas periodísticas profesionales. Responde SIEMPRE en formato JSON."
        },
        {
          role: "user",
          content: `Redacta una noticia completa basada en este cable:
          TITULAR: ${cable.title}
          DESCRIPCIÓN: ${cable.description}
          
          Estructura de respuesta (JSON):
          {
            "title": "Titular con garra",
            "subtitle": "Subtítulo informativo",
            "paragraph1": "Introducción (mínimo 50 palabras)",
            "paragraph2": "Cuerpo con detalles y contexto",
            "paragraph3": "Conclusión o cierre periodístico"
          }`
        }
      ],
      model: modelName,
      temperature: 0.65, // Equilibrio entre creatividad y rigor
      response_format: { type: "json_object" } 
    });

    const content = chatCompletion.choices[0]?.message?.content;
    
    if (!content) throw new Error("Respuesta vacía de Groq");

    return JSON.parse(content);

  } catch (error) {
    console.error("❌ [Groq Service Error]:", error.message);
    return null;
  }
};