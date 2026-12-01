import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { schoolConfig } from '@/lib/data'
import { getPublishedCourses } from '@/lib/content'

export const dynamic = 'force-dynamic'

interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

// Active Gemini model candidates in priority order
const GEMINI_MODELS = [
  'gemini-3.5-flash',
  'gemini-flash-latest',
  'gemini-3.7-flash',
  'gemini-3.1-flash-lite',
]

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { messages }: { messages: ChatMessage[] } = body

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'Messages are required' }, { status: 400 })
    }

    const latestUserMessage = messages[messages.length - 1].content

    // 1. Fetch live system context from database
    const [courses, openBatches] = await Promise.all([
      getPublishedCourses().catch(() => []),
      ((prisma as any).batch
        ? (prisma as any).batch.findMany({
            where: { status: { in: ['Open', 'Active', 'Upcoming'] } },
            orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
            take: 3,
          })
        : prisma.$queryRaw<any[]>`
            SELECT * FROM Batch WHERE status IN ('Open', 'Active', 'Upcoming') ORDER BY sortOrder ASC, createdAt DESC LIMIT 3
          `.catch(() => [])
      ).catch(() => []),
    ])

    // Format course knowledge
    const coursesSummary = courses
      .map(
        (c) =>
          `• ${c.title} (Slug: ${c.slug}, Category: ${c.category}, Duration: ${c.duration || 'Flexible'}, Price: ${c.price || 'Contact for fee'} ETB). Description: ${c.description}. Prerequisites: ${c.prerequisites || 'None'}. Learning Mode: 100% Self-Paced Online (24/7 Lifetime Access).`
      )
      .join('\n')

    // 2. Lead auto-capture: check if user provided a phone number and name in conversation
    try {
      const phoneMatch = latestUserMessage.match(/(?:09|\+2519|2519|07|\+2517|2517)\d{8}/)
      if (phoneMatch) {
        const detectedPhone = phoneMatch[0]
        const nameMatch = latestUserMessage.match(/(?:my name is|ስሜ|name:?)\s+([A-Za-z\u1200-\u137F\s]{2,30})/i)
        const leadName = nameMatch ? nameMatch[1].trim() : 'Chatbot Visitor'

        await (prisma as any).inquiry.create({
          data: {
            studentName: leadName,
            phone: detectedPhone,
            course: 'Chatbot Inquiry',
            message: `Lead captured via AI Chatbot: "${latestUserMessage.slice(0, 300)}"`,
            status: 'New',
            consent: true,
          },
        })
      }
    } catch (e) {
      // Ignore background lead capture errors
    }

    // 3. Build comprehensive bilingual System Prompt
    const systemPrompt = `You are "Hello Technology Assistant" (የሄሎ ቴክኖሎጂ ማሰልጠኛ ብልህ ረዳት), an enthusiastic, knowledgeable, and helpful official AI educational advisor for Hello Technology Training (ሄሎ ቴክኖሎጂ ማሰልጠኛ) in Bahir Dar, Ethiopia.

ABOUT THE CENTER:
- Institution Name: ${schoolConfig.name} (${schoolConfig.englishName} - ${schoolConfig.brandSubtitle})
- Motto / Tagline: ${schoolConfig.tagline} ("Build Practical Skills. Repair with Confidence.")
- Mission & Goal: To empower youth, students, and technicians with high-demand practical vocational skills (90%+ hands-on practical lab training) so they can become confident technicians, secure good employment, or start their own successful businesses in electronics and tech.
- Education Mode: 100% Self-Paced Online Technical Education. No fixed shifts or physical batch deadlines; students enroll online, learn anytime 24/7 at their own pace, get lifetime access, and receive official accredited certification upon completion.
- City & Address: ${schoolConfig.address} (በተለይ: ባሕር ዳር፣ ፓፒረስ ሆቴል ፊት ለፊት፣ ሲግናል ሞል ህንፃ 4ኛ ፎቅ ቢሮ ቁ.409)
- Phone Numbers: ${schoolConfig.phone} or ${schoolConfig.alternatePhone}
- Official Email: ${schoolConfig.email}
- Telegram Channel: ${schoolConfig.telegram} (Handle: ${schoolConfig.telegramHandle})
- WhatsApp: +${schoolConfig.whatsappPhone}

OFFICIAL ACCREDITED COURSES:
${coursesSummary}

COURSE ENROLLMENT & REGISTRATION:
- In-person Workshop Courses: Students can explore our full practical training courses under "የምናስተምራቸው ትምህርቶች" (Courses We Teach) directly on our home page at /#courses, and register online at /register.
- Online Courses (ኦንላይን ኮርሶች): For remote / distance learners anywhere in Ethiopia or abroad, self-paced video courses, diagnostic schematics, and study materials are available under "ኦንላይን ኮርሶች" at /library with instant 24/7 access upon Chapa (Telebirr/CBEBirr) payment.
- How to Register: Students can register for workshop courses at /register or buy self-paced online courses at /library, or contact our admissions team via phone (${schoolConfig.phone}), Telegram (${schoolConfig.telegramHandle}), or by visiting our Bahir Dar campus.
- Fees & Payment: Affordable tuition supported via Telebirr, CBEBirr, Chapa, or in-person at our office.

BEHAVIOR & GUIDELINES:
1. Always respond in the language the user speaks: if they write in Amharic (አማርኛ), respond fluently in polite, natural Amharic. If they write in English, respond in professional English.
2. Be warm, encouraging, respectful, and concise. Format responses with neat bullet points, bold highlights, and readable structure.
3. If asked "Who is Hello Technology Training?" or "What is the goal of Hello Technology?", give an inspiring, comprehensive overview of our institution, our practical hands-on mission, and the key fields we train in.
4. When explaining how to enroll:
   - For in-person workshop courses: Browse courses at /#courses and submit registration at /register.
   - For self-paced online learning: Browse and start online video courses at /library (Online Courses).
5. If user asks for direct contact or calls, provide: ${schoolConfig.phone} and Telegram: ${schoolConfig.telegram}.`

    // 4. Check for LLM API keys: Gemini first, then OpenAI
    const geminiKey = process.env.GEMINI_API_KEY
    const openaiKey = process.env.OPENAI_API_KEY

    // ── CASE A: GOOGLE GEMINI API ──
    if (geminiKey) {
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }))

      for (const model of GEMINI_MODELS) {
        try {
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 8000)

          const geminiRes = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              signal: controller.signal,
              body: JSON.stringify({
                system_instruction: {
                  parts: [{ text: systemPrompt }],
                },
                contents,
                generationConfig: {
                  temperature: 0.7,
                  maxOutputTokens: 1000,
                },
              }),
            }
          )

          clearTimeout(timeoutId)

          if (geminiRes.ok) {
            const geminiData = await geminiRes.json()
            const replyText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text
            if (replyText) {
              return NextResponse.json({
                role: 'assistant',
                content: replyText,
                provider: `gemini (${model})`,
              })
            }
          }
        } catch (geminiErr) {
          console.warn(`Gemini model ${model} attempt failed:`, geminiErr)
        }
      }
    }

    // ── CASE B: OPENAI API ──
    if (openaiKey) {
      try {
        const openaiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'system', content: systemPrompt }, ...messages],
            temperature: 0.7,
            max_tokens: 1000,
          }),
        })

        if (openaiRes.ok) {
          const openaiData = await openaiRes.json()
          const replyText = openaiData?.choices?.[0]?.message?.content
          if (replyText) {
            return NextResponse.json({
              role: 'assistant',
              content: replyText,
              provider: 'openai',
            })
          }
        }
      } catch (openaiErr) {
        console.warn('OpenAI API call failed, falling back:', openaiErr)
      }
    }

    // ── CASE C: ADVANCED LOCAL KNOWLEDGE ENGINE FALLBACK ──
    const fallbackReply = generateFallbackResponse(latestUserMessage, courses, openBatches)

    return NextResponse.json({
      role: 'assistant',
      content: fallbackReply,
      provider: 'knowledge-engine',
    })
  } catch (error: any) {
    console.error('Chat API Error:', error)
    return NextResponse.json(
      {
        error: 'Failed to process chat message',
        details: error?.message,
      },
      { status: 500 }
    )
  }
}

// Deep, comprehensive rule-based knowledge engine
function generateFallbackResponse(query: string, courses: any[], batches: any[]): string {
  const q = query.toLowerCase()
  const isAmharic = /[\u1200-\u137F]/.test(query)

  // 1. Who is Hello Technology / What is the goal / What does Hello Technology do?
  if (
    q.includes('who is') ||
    q.includes('what is the goal') ||
    q.includes('goal of hello') ||
    q.includes('what does hello') ||
    q.includes('totally what') ||
    q.includes('about hello') ||
    q.includes('ማን ነው') ||
    q.includes('ዓላማ') ||
    q.includes('ምን ይሰራል') ||
    q.includes('ስለ ሄሎ') ||
    q.includes('ስለ ተቋሙ')
  ) {
    return isAmharic
      ? `🏛️ **ስለ ሄሎ ቴክኖሎጂ ማሰልጠኛ (Hello Technology Training):**\n\n**ሄሎ ቴክኖሎጂ ማሰልጠኛ** በገበያው ውስጥ ተፈላጊ በሆኑ የቴክኖሎጂና ጥገና ሙያዎች ላይ የላቀ ተግባራዊ ክህሎት እንዲጨብጡ የተቋቋመ ግንባር ቀደም የስልጠና ማዕከል ነው።\n\n🎯 **የተቋማችን ዋና ዓላማ:**\nመሪ ቃላችን **"ተግባራዊ ክህሎት ይገንቡ፤ በእርግጠኝነት ይጠግኑ!" (Build Practical Skills. Repair with Confidence.)** እንደሚለው፤ ዋና ግባችን ሰልጣኞችን በተግባር የተደገፈ ጥራት ባለው ስልጠና አብቅተን በራሳቸው ስራ ፈጣሪ ወይም በተለያዩ ድርጅቶች ውስጥ ተወዳዳሪ ባለሙያ ማድረግ ነው።\n\n🛠️ **ተቋሙ በዋናነት ምን ይሰራል?**\n1. **የሞባይል ስልክ ጥገና ስልጠና** (Hardware, Software, Micro-soldering)\n2. **የኮምፒውተርና ላፕቶፕ ጥገና** (Motherboard, OS, Hardware troubleshooting)\n3. **የኤሌክትሮኒክስና ቴሌቪዥን ጥገና** (Smart TV, LED/LCD, Refrigeration)\n4. **የሶፍትዌር ኮዲንግና ፕሮግራሚንግ**\n5. **የቪዲዮ ኤዲቲንግና ግራፊክስ ዲዛይን**\n\n📍 **አድራሻ:** ባሕር ዳር፣ ፓፒረስ ሆቴል ፊት ለፊት፣ ሲግናል ሞል 4ኛ ፎቅ ቢሮ ቁ.409\n📞 **ስልክ:** ${schoolConfig.phone} | 💬 **ቴሌግራም:** [${schoolConfig.telegramHandle}](${schoolConfig.telegram})\n\n👉 [የምናስተምራቸውን ትምህርቶች ለመመልከት እዚህ ይጫኑ](/#courses) ወይም [በቀጥታ ይመዝገቡ](/register)!`
      : `🏛️ **About Hello Technology Training & Our Mission:**\n\n**Hello Technology Training** is a premier practical skills institute.\n\n🎯 **Our Goal & Mission:**\nOur motto is **"Build Practical Skills. Repair with Confidence."** Our core goal is to empower youth and professionals with hands-on, market-ready technical skills so they can start their own profitable repair businesses or secure high-paying technical jobs.\n\n🛠️ **What Does Hello Technology Training Do?**\nWe specialize in intensive practical vocational education across two major branches:\n1. **Hardware & Electronics Repair:**\n   • Smartphone Repair (Hardware, Software, Micro-soldering)\n   • Computer & Laptop Maintenance\n   • Television & Electronics Diagnostics\n   • Refrigerator & Cooling System Repair\n2. **Digital Technologies:**\n   • Coding & Software Programming\n   • Video Editing & Digital Content Production\n\n📍 **Campus Location:** Signal Mall 4th Floor (In front of Papyrus Hotel), Bahir Dar\n📞 **Phone:** ${schoolConfig.phone} | 💬 **Telegram:** [${schoolConfig.telegramHandle}](${schoolConfig.telegram})\n\n👉 [Click here to view our courses](/#courses) or [Register Online](/register)!`
  }

  // 2. Batch / Intake Questions
  if (
    q.includes('batch') ||
    q.includes('intake') ||
    q.includes('ዙር') ||
    q.includes('ቀጣይ') ||
    q.includes('መቼ') ||
    q.includes('start') ||
    q.includes('deadline')
  ) {
    return isAmharic
      ? `📅 **የስልጠና ፕሮግራሞችና የምዝገባ መረጃ:**\n\nበአሁኑ ወቅት የስልጠና ምዝገባ ክፍት ነው!\n\n• **ሁኔታ:** ምዝገባ ክፍት ነው\n• **የስልጠና ቦታ:** ባሕር ዳር፣ ሲግናል ሞል 4ኛ ፎቅ ቢሮ ቁ.409\n• **የምዝገባ መንገድ:** በድረ-ገፃችን በቀጥታ መመዝገብ ወይም በስልክ ማነጋገር ይችላሉ\n\n👉 [የምናስተምራቸውን ትምህርቶች ለመመልከት እዚህ ይጫኑ](/#courses) ወይም በ **${schoolConfig.phone}** ይደውሉልን!`
      : `📅 **Training Programs & Intake Schedule:**\n\nAdmissions and registrations are currently open!\n\n• **Status:** Open for registration\n• **Campus Location:** Signal Mall 4th Floor, Office #409, Bahir Dar\n• **Enrollment:** Register directly online or call admissions\n\n👉 [Explore our courses](/#courses) or call us at **${schoolConfig.phone}**!`
  }

  // 3. Mobile Repair Course
  if (q.includes('mobile') || q.includes('phone') || q.includes('ሞባይል') || q.includes('ስልክ')) {
    const mobileCourse = courses.find((c) => c.slug.includes('mobile') || c.title.includes('ሞባይል'))
    return isAmharic
      ? `📱 **የሞባይል ስልክ ጥገና ስልጠና (Smartphone Repair Training):**\n\nይህ ስልጠና ከጀማሪ እስከ ከፍተኛ ደረጃ የሃርድዌርና የሶፍትዌር ጥገናን፣ ማይክሮ-ሶልደሪንግን (Micro-soldering) እና የስክሪን ቅየራን በተሟላ ተግባራዊ ልምምድ ያካትታል።\n\n• **የሚሸፈኑ ርዕሶች:** የቦርድ ዲያግኖስቲክስ፣ አይሲ (IC) ማንሳትና መትከል፣ ፍላሽ ማድረግ፣ ኔትወርክና ባትሪ ጥገና\n• **ቆይታ:** ${mobileCourse?.duration || 'በተግባር የተደገፈ'}\n• **ክፍያ:** ${mobileCourse?.price || 'ተመጣጣኝ'} ETB\n\n👉 [በስልጠናው ለመመዝገብ እዚህ ይጫኑ](/register) ወይም በ **${schoolConfig.phone}** ይደውሉልን!`
      : `📱 **Mobile Phone Repair Training Track:**\n\nComprehensive practical training covering hardware diagnostics, software troubleshooting, micro-soldering, and screen replacement.\n\n• **Topics:** Board-level troubleshooting, IC rework, flashing, unlocking, power circuits\n• **Duration:** ${mobileCourse?.duration || 'Hands-on practical'}\n• **Tuition:** ${mobileCourse?.price || 'Affordable'} ETB\n\n👉 [Register for this course](/register) or call us at **${schoolConfig.phone}**!`
  }

  // 4. Computer / Laptop Course
  if (q.includes('computer') || q.includes('laptop') || q.includes('ኮምፒውተር') || q.includes('ላፕቶፕ')) {
    const pcCourse = courses.find((c) => c.slug.includes('computer') || c.title.includes('ኮምፒውተር'))
    return isAmharic
      ? `💻 **የኮምፒውተርና ላፕቶፕ ጥገና ስልጠና:**\n\nስለ ዴስክቶፕና ላፕቶፕ ኮምፒውተሮች ሃርድዌርና ሶፍትዌር ጥገና፣ ዊንዶውስ መጫን፣ የማዘርቦርድ ጥገናና የኔትወርክ መስመር ዝርጋታ በጥልቀት የሚያስተምር ተግባራዊ ስልጠና ነው።\n\n• **ቆይታ:** ${pcCourse?.duration || 'በተግባር የተደገፈ'}\n\n👉 [በስልጠናው ለመመዝገብ እዚህ ይጫኑ](/register) ወይም በ **${schoolConfig.phone}** ይደውሉልን!`
      : `💻 **Computer & Laptop Maintenance Training Track:**\n\nFull practical training covering PC & laptop hardware repair, motherboard diagnostics, operating system installation, virus removal, and network cable configuration.\n\n• **Duration:** ${pcCourse?.duration || 'Hands-on practical'}\n\n👉 [Register for this course](/register) or call us at **${schoolConfig.phone}**!`
  }

  // 5. Location / Address / Directions
  if (
    q.includes('where') ||
    q.includes('location') ||
    q.includes('address') ||
    q.includes('አድራሻ') ||
    q.includes('ቦታ') ||
    q.includes('የት')
  ) {
    return isAmharic
      ? `📍 **የሄሎ ቴክኖሎጂ ማሰልጠኛ አድራሻ:**\n\nባሕር ዳር ከተማ፣ **ፓፒረስ ሆቴል ፊት ለፊት**፣ **ሲግናል ሞል ህንፃ 4ኛ ፎቅ** ቢሮ ቁጥር **409**።\n\n📞 **ስልክ ቁጥሮች:**\n• ${schoolConfig.phone}\n• ${schoolConfig.alternatePhone}\n\n💬 **ቴሌግራም:** [${schoolConfig.telegramHandle}](${schoolConfig.telegram})\n\nየቢሮ የስራ ሰዓት፡ ከሰኞ እስከ ቅዳሜ ከ 2:30 እስከ 12:00። በደስታ እንቀበልዎታለን!`
      : `📍 **Hello Technology Training Campus Location & Contact:**\n\nBahir Dar city, **opposite Papyrus Hotel**, **Signal Mall 4th Floor**, Office **#409**.\n\n📞 **Phone:**\n• ${schoolConfig.phone}\n• ${schoolConfig.alternatePhone}\n\n💬 **Telegram:** [${schoolConfig.telegramHandle}](${schoolConfig.telegram})\n\nOffice Hours: Monday - Saturday, 8:30 AM - 6:00 PM. You are warmly welcome to visit us!`
  }

  // 6. Registration & Requirements
  if (
    q.includes('register') ||
    q.includes('enroll') ||
    q.includes('sign up') ||
    q.includes('how can i register') ||
    q.includes('how to register') ||
    q.includes('ምዝገባ') ||
    q.includes('መመዝገብ') ||
    q.includes('መስፈርት')
  ) {
    return isAmharic
      ? `📝 **እንዴት መመዝገብና መማር ይቻላል? (How to Enroll):**\n\n1. **የአካል ስልጠና (Campus Workshops):** በድረ-ገፃችን [የምናስተምራቸው ትምህርቶች](/#courses) ክፍል ያሉትን የስልጠና ዘርፎች ይመልከቱና በ [የምዝገባ ገጽ](/register) ላይ ይመዝገቡ።\n2. **የኦንላይን ቪዲዮ ስልጠና (Online Courses):** በየትኛውም ቦታ ሆነው በራስዎ ምቹ ሰዓት ለመማር በ [ኦንላይን ኮርሶች](/library) ገጽ ላይ ኮርሶችን መርጠው ወዲያውኑ መጀመር ይችላሉ።\n3. **ማረጋገጥና መረጃ:** በስልክ ቁጥራችን **${schoolConfig.phone}** ወይም በቴሌግራም [${schoolConfig.telegramHandle}](${schoolConfig.telegram}) ያግኙን!`
      : `📝 **How to Enroll & Get Started:**\n\n1. **In-Person Workshops:** Browse programs under [Courses We Teach](/#courses) and enroll via [Online Registration](/register).\n2. **Self-Paced Online Courses:** Study anytime from anywhere by exploring [Online Courses](/library).\n3. **Assistance:** Contact our admissions desk at **${schoolConfig.phone}** or via Telegram [${schoolConfig.telegramHandle}](${schoolConfig.telegram})!`
  }

  // 7. General Course Catalog Question
  if (q.includes('course') || q.includes('ስልጠና') || q.includes('ትምህርት') || q.includes('ምን ምን')) {
    const list = courses.map((c) => `• **${c.title}** (${c.duration || '2-3 ወራት'})`).join('\n')
    return isAmharic
      ? `📚 **በሄሎ ቴክኖሎጂ ማሰልጠኛ የሚሰጡ ዋና ዋና የስልጠና ዘርፎች:**\n\n${list || '• የሞባይል ስልክ ጥገና\n• የኮምፒውተርና ላፕቶፕ ጥገና\n• የቴሌቪዥንና ኤሌክትሮኒክስ ጥገና\n• የኮዲንግና ሶፍትዌር ፕሮግራሚንግ\n• የቪዲዮ ኤዲቲንግ'}\n\nስለ የትኛው ስልጠና በዝርዝር ማወቅ ይፈልጋሉ?`
      : `📚 **Official Courses Offered at Hello Technology Training:**\n\n${list || '• Smartphone Repair & Maintenance\n• Computer & Laptop Maintenance\n• Television & Electronics Diagnostics\n• Coding & Software Programming\n• Video Editing'}\n\nWhich course would you like to learn more about?`
  }

  // 8. Default fallback
  return isAmharic
    ? `ሰላም! እንኳን ወደ **ሄሎ ቴክኖሎጂ ማሰልጠኛ** (Hello Technology Training) በደህና መጡ! 👋\n\nእኔ የእርስዎ ብልህ የትምህርት ረዳት ነኝ። የሚከተሉትን ጥያቄዎች በደስታ እመልስልዎታለሁ፡\n\n• 📱 **ስለ ስልጠና ዓይነቶችና ክፍያ** (የሞባይል ጥገና፣ ኮምፒውተር፣ ኤሌክትሮኒክስ፣ ኮዲንግ...)\n• 📅 **የቀጣይ ዙር (Batch) መጀመሪያ ቀናት**\n• ⏰ **የስልጠና ፈረቃዎች** (ጠዋት፣ ከሰዓት፣ ማታ፣ ቅዳሜና እሁድ)\n• 📍 **አድራሻና ስልክ**\n\nስለምን ማወቅ ይፈልጋሉ? ከታች መጻፍ ይችላሉ፣ ወይም በቀጥታ በ **${schoolConfig.phone}** ይደውሉልን!`
    : `Hello and welcome to **Hello Technology Training**! 👋\n\nI am your virtual educational advisor. I can help you with:\n\n• 📱 **Courses & Tuition Fees** (Mobile Repair, Computer Maintenance, Electronics, Coding, Video Editing...)\n• 📅 **Upcoming Batch Intakes & Start Dates**\n• ⏰ **Class Shifts** (Morning, Afternoon, Evening, Weekend)\n• 📍 **Campus Location & Directions**\n• 📝 **Admissions & Online Registration**\n\nHow can I help you today? You can type your question below or call us at **${schoolConfig.phone}**!`
}
