---
title: "AI intake: law firms"
service: ai
industry: law-firms
# After-hours intake, not legal advice: the assistant says so up front, takes
# the basics and books a consultation. The confirmation text carries no
# details of the matter. An existing client's urgent call is put through.
frontDesk:
  businessName: "Your Law Firm"
  icon: "lu:scale"
  label: "AI intake"
  deskLabel: "Intake"
  booking:
    lines:
      - { who: desk, at: "0:00", say: "Thanks for calling Your Law Firm. I'm the firm's virtual assistant. I can't give legal advice, but I can set up a time with an attorney." }
      - { who: caller, at: "0:08", say: "My father passed away last month, and I think I'm the executor of his will." }
      - { who: desk, at: "0:15", say: "I'm sorry for your loss. I can book a consultation with one of our estate attorneys. Is the estate in New Jersey?" }
      - { who: caller, at: "0:24", say: "Yes, in Westfield. When could I come in?" }
      - { who: desk, at: "0:29", say: "The earliest consultation is Monday at 10 AM. Should I book that for you?" }
      - { who: caller, at: "0:35", say: "Yes please." }
    jobs:
      - { day: 0, start: 7, hours: 2, title: "Court hearing", detail: "Attorney A" }
      - { day: 1, start: 9, hours: 2, title: "Real estate closing" }
      - { day: 1, start: 12, hours: 1, title: "Will signing" }
      - { day: 2, start: 8, hours: 3, title: "Deposition", detail: "Attorney B" }
      - { day: 3, start: 10, hours: 1, title: "Client call" }
      - { day: 4, start: 9, hours: 2, title: "Mediation", detail: "Attorney A" }
      - { day: 4, start: 12, hours: 1, title: "Trust review" }
    booked:
      title: "Estate consultation"
      detail: "New client · booked by intake"
      start: 10
    text:
      message: "Hi from Your Law Firm. Your consultation is booked for Monday, November 23 at 10:00 AM. Reply here if you need to change it."
    heading: "Every call answered in your firm's name"
    bookedHeading: "Booked straight into the firm's calendar"
    caption: "Someone calls after hours. Intake takes the details, any hour."
    bookedCaption: "On the attorney's calendar, with a text to the new client."
  transfer:
    callTime: "Monday 2:18 PM"
    lines:
      - { who: desk, at: "0:00", say: "Thanks for calling Your Law Firm. I'm the firm's virtual assistant. How can I help?" }
      - { who: caller, at: "0:05", say: "I'm a current client. My closing is Thursday and the lender just changed the date." }
      - { who: desk, at: "0:12", say: "Thanks for letting us know. I'll put you through to your attorney now." }
    note: "Current client: Thursday closing, the lender changed the date."
    heading: "Put through when it matters"
    caption: "A current client with something urgent? Put through, with a note."
---
