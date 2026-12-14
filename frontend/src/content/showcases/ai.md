---
title: "AI front desk: default (roofing)"
service: ai
frontDesk:
  businessName: "Your Roofing Co."
  icon: "lu:house"
  label: "AI front desk"
  deskLabel: "Front desk"
  booking:
    callTime: "Saturday 9:41 PM"
    lines:
      - { who: desk, at: "0:00", say: "Thanks for calling Your Roofing Co., this is the virtual assistant. How can I help?" }
      - { who: caller, at: "0:04", say: "Hi, we've got water dripping through the bedroom ceiling. It started with the rain tonight." }
      - { who: desk, at: "0:12", say: "Sorry to hear that. I can get someone out to inspect the roof. Is the leak still active right now?" }
      - { who: caller, at: "0:21", say: "Yes, slowly. Do you come out to Westfield?" }
      - { who: desk, at: "0:26", say: "We do. The earliest inspection is Monday at 8 AM. Should I book that for you?" }
      - { who: caller, at: "0:33", say: "Yes please." }
    calendarTitle: "Next week"
    jobs:
      - { day: 0, start: 10, hours: 3, title: "Roof replacement", detail: "Crew A" }
      - { day: 1, start: 7, hours: 4, title: "Roof replacement", detail: "Crew A" }
      - { day: 1, start: 12, hours: 1, title: "Gutter estimate" }
      - { day: 2, start: 8, hours: 2, title: "Repair visit" }
      - { day: 2, start: 11, hours: 1, title: "Roof inspection" }
      - { day: 4, start: 7, hours: 3, title: "Flat roof membrane", detail: "Crew B" }
      - { day: 4, start: 11, hours: 1, title: "Roof estimate" }
    booked:
      title: "Roof leak inspection"
      detail: "Westfield · booked by the front desk"
      start: 8
      hours: 1.5
    text:
      time: "Saturday 9:44 PM"
      message: "Hi from Your Roofing Co.! Your roof leak inspection is booked for Monday, November 23 at 8:00 AM in Westfield. Reply here if you need to change it."
      reply: "Thank you!"
    heading: "Every call answered in your name"
    bookedHeading: "Booked straight into your calendar"
    caption: "Someone calls your number. The front desk answers, any hour."
    bookedCaption: "On your calendar, with a text to the homeowner."
  transfer:
    callTime: "Sunday 2:18 PM"
    lines:
      - { who: desk, at: "0:00", say: "Thanks for calling Your Roofing Co., this is the virtual assistant. How can I help?" }
      - { who: caller, at: "0:05", say: "We manage three buildings nearby with flat roofs. I'd like to talk to the owner." }
      - { who: desk, at: "0:11", say: "Of course. I'll put you through to the owner now." }
    note: "Commercial flat roofs: three buildings nearby. Asked to speak with the owner."
    heading: "Put through to you when it matters"
    caption: "Asked for the owner? Put through, with a note on why."
---
