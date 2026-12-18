/* ภาษาอังกฤษง่ายๆ ที่ชาวอเมริกันใช้จริงบ่อยๆ (ชุดเริ่มต้น ~45 ข้อ)
   รูปแบบแต่ละข้อ: [ชนิด, สำนวน, ความหมายไทย, ประโยคตัวอย่างสั้นๆ, แปลประโยค]
   ชนิด: PV = phrasal verb · ID = idiom · EX = ประโยค/วลีที่ใช้บ่อย
   หลักการเลือก: ใช้บ่อยมาก · ตัวอย่างสั้น ไม่เกิน ~7 คำ · ตัดสำนวนยากออก */
module.exports = [
  {
    title: 'ทักทายและตอบรับ (ใช้ทุกวัน)', en: 'Greetings & Replies', items: [
      ['EX', 'How’s it going?', 'เป็นไงบ้าง / สบายดีไหม', 'Hey! How’s it going?', 'ว่าไง เป็นไงบ้าง'],
      ['EX', 'What’s up?', 'ว่าไง / มีอะไรใหม่ไหม', 'Hey, what’s up?', 'ว่าไง มีอะไรใหม่ไหม'],
      ['EX', 'Not bad.', 'ก็ไม่เลว / ก็ดี', 'How are you? — Not bad.', 'สบายดีไหม — ก็ดีนะ'],
      ['EX', 'Sure.', 'ได้เลย / แน่นอน', 'Can you help me? — Sure.', 'ช่วยหน่อยได้ไหม — ได้เลย'],
      ['EX', 'Of course.', 'แน่นอน / ได้อยู่แล้ว', 'Can I sit here? — Of course.', 'ฉันนั่งตรงนี้ได้ไหม — ได้เลย'],
      ['EX', 'No problem.', 'ไม่มีปัญหา / ไม่เป็นไร', 'Thanks! — No problem.', 'ขอบคุณ — ไม่เป็นไร'],
      ['EX', 'No worries.', 'ไม่ต้องห่วง / ไม่เป็นไร', 'Sorry I’m late. — No worries.', 'ขอโทษที่มาสาย — ไม่เป็นไร'],
      ['EX', 'Sounds good.', 'ฟังดูดี / ตกลง', 'Let’s meet at six. — Sounds good.', 'เจอกันหกโมง — ตกลง'],
      ['EX', 'Me too.', 'ฉันก็เหมือนกัน', 'I’m tired. — Me too.', 'ฉันเหนื่อย — ฉันก็เหมือนกัน'],
      ['EX', 'Really?', 'จริงเหรอ', 'I got a new job. — Really?', 'ฉันได้งานใหม่ — จริงเหรอ'],
      ['EX', 'Just a second.', 'รอแป๊บนึง', 'Just a second. I’ll be right back.', 'รอแป๊บนึง เดี๋ยวมา'],
      ['EX', 'Take your time.', 'ไม่ต้องรีบ', 'Take your time.', 'ไม่ต้องรีบนะ'],
      ['EX', 'Never mind.', 'ช่างเถอะ', 'Never mind. It’s okay.', 'ช่างเถอะ ไม่เป็นไร'],
      ['EX', 'I’m not sure.', 'ฉันไม่แน่ใจ', 'I’m not sure. Maybe.', 'ฉันไม่แน่ใจ อาจจะ'],
      ['EX', 'See you later.', 'แล้วเจอกัน', 'Bye! See you later.', 'บาย แล้วเจอกัน']
    ]
  },
  {
    title: 'ความรู้สึก', en: 'Feelings', items: [
      ['EX', 'I’m tired.', 'ฉันเหนื่อย', 'I’m so tired today.', 'วันนี้ฉันเหนื่อยมาก'],
      ['EX', 'I’m busy.', 'ฉันไม่ว่าง / ยุ่งอยู่', 'Sorry, I’m busy right now.', 'ขอโทษ ตอนนี้ฉันยุ่งอยู่'],
      ['EX', 'I’m bored.', 'ฉันเบื่อ', 'I’m bored. Let’s go out.', 'ฉันเบื่อ ออกไปข้างนอกกันเถอะ'],
      ['EX', 'I’m excited.', 'ฉันตื่นเต้น / ตั้งตารอ', 'I’m excited about the trip.', 'ฉันตื่นเต้นกับทริปนี้'],
      ['EX', 'That’s great!', 'เยี่ยมเลย!', 'I passed the test! — That’s great!', 'ฉันสอบผ่าน — เยี่ยมเลย'],
      ['EX', 'That’s too bad.', 'เสียใจด้วยนะ / น่าเสียดาย', 'I lost my phone. — That’s too bad.', 'ฉันทำโทรศัพท์หาย — เสียใจด้วยนะ'],
      ['PV', 'calm down', 'ใจเย็นๆ', 'Calm down. It’s okay.', 'ใจเย็นๆ ไม่เป็นไร'],
      ['ID', 'hang in there', 'อดทนไว้ / สู้ๆ', 'Hang in there. You can do it.', 'อดทนไว้ คุณทำได้']
    ]
  },
  {
    title: 'กิจวัตรประจำวัน', en: 'Daily Routine', items: [
      ['PV', 'wake up', 'ตื่นนอน', 'I wake up at six.', 'ฉันตื่นตอนหกโมง'],
      ['PV', 'get up', 'ลุกจากเตียง', 'Get up! It’s late.', 'ลุกได้แล้ว สายแล้ว'],
      ['PV', 'put on', 'สวม / ใส่', 'Put on your jacket.', 'ใส่แจ็กเก็ตด้วย'],
      ['PV', 'turn off', 'ปิด (ไฟ/เครื่อง)', 'Turn off the light.', 'ปิดไฟด้วย'],
      ['PV', 'go out', 'ออกไปข้างนอก', 'Let’s go out tonight.', 'คืนนี้ออกไปข้างนอกกันเถอะ'],
      ['PV', 'come back', 'กลับมา', 'I’ll come back soon.', 'เดี๋ยวฉันกลับมา'],
      ['PV', 'sit down', 'นั่งลง', 'Please sit down.', 'เชิญนั่ง'],
      ['PV', 'hurry up', 'รีบหน่อย', 'Hurry up! We’re late.', 'รีบหน่อย เราสายแล้ว']
    ]
  },
  {
    title: 'อาหารและซื้อของ', en: 'Food & Shopping', items: [
      ['EX', 'I’m hungry.', 'ฉันหิว', 'I’m hungry. Let’s eat.', 'ฉันหิว กินข้าวกันเถอะ'],
      ['PV', 'eat out', 'กินข้าวนอกบ้าน', 'Let’s eat out tonight.', 'คืนนี้ไปกินข้างนอกกัน'],
      ['EX', 'It’s on me.', 'ฉันเลี้ยงเอง', 'Dinner’s on me.', 'มื้อนี้ฉันเลี้ยง'],
      ['EX', 'For here or to go?', 'ทานที่นี่หรือกลับบ้าน', 'For here or to go? — To go.', 'ทานที่นี่หรือกลับบ้าน — กลับบ้านครับ'],
      ['EX', 'How much is it?', 'ราคาเท่าไร', 'Excuse me, how much is it?', 'ขอโทษนะ ราคาเท่าไร'],
      ['PV', 'try on', 'ลองใส่', 'Can I try this on?', 'ขอลองใส่ได้ไหม'],
      ['EX', 'I’ll take it.', 'ฉันเอาอันนี้', 'I like it. I’ll take it.', 'ฉันชอบ เอาอันนี้']
    ]
  },
  {
    title: 'เดินทางและนัดเจอ', en: 'Getting Around & Meeting Up', items: [
      ['EX', 'I’m on my way.', 'ฉันกำลังไปแล้ว', 'Don’t worry. I’m on my way.', 'ไม่ต้องห่วง ฉันกำลังไป'],
      ['PV', 'get on', 'ขึ้น (รถ/รถไฟ/เครื่องบิน)', 'Get on the bus.', 'ขึ้นรถบัสเลย'],
      ['PV', 'get off', 'ลง (รถ/รถไฟ)', 'I get off here.', 'ฉันลงตรงนี้'],
      ['PV', 'stop by', 'แวะ', 'I’ll stop by later.', 'เดี๋ยวฉันแวะไป'],
      ['PV', 'hang out', 'ไปเที่ยวด้วยกัน / ใช้เวลาด้วยกัน', 'Let’s hang out this weekend.', 'สุดสัปดาห์นี้ไปเที่ยวกันเถอะ']
    ]
  }
];
