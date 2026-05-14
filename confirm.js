// 토스페이먼츠 결제 승인 API
// Vercel Serverless Function

export default async function handler(req, res) {
  // CORS 헤더 (Carrd에서 호출 허용)
  res.setHeader("Access-Control-Allow-Origin", "https://brainai.carrd.co");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // preflight 요청 처리
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { paymentKey, orderId, amount } = req.body;

  // 필수값 확인
  if (!paymentKey || !orderId || !amount) {
    return res.status(400).json({ error: "필수 파라미터가 없습니다." });
  }

  // 시크릿 키 (Vercel 환경변수에서 읽기)
  const secretKey = process.env.TOSS_SECRET_KEY;

  // 토스페이먼츠 승인 API 호출
  try {
    const response = await fetch(
      "https://api.tosspayments.com/v1/payments/confirm",
      {
        method: "POST",
        headers: {
          Authorization:
            "Basic " + Buffer.from(secretKey + ":").toString("base64"),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ paymentKey, orderId, amount }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("토스 승인 실패:", data);
      return res.status(response.status).json({
        error: data.message || "결제 승인에 실패했습니다.",
        code: data.code,
      });
    }

    // 승인 성공 → 여기서 DB 저장, 이메일 발송 등 추가 가능
    console.log("결제 승인 성공:", data.orderId, data.totalAmount);

    return res.status(200).json({
      success: true,
      orderId: data.orderId,
      amount: data.totalAmount,
      method: data.method,
    });
  } catch (error) {
    console.error("서버 오류:", error);
    return res.status(500).json({ error: "서버 오류가 발생했습니다." });
  }
}
