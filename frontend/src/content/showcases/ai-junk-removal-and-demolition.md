---
title: "AI front desk: junk removal and demolition"
service: ai
industry: junk-removal-and-demolition
# A garage cleanout: the assistant asks for photos to price it, as haulers
# quote, then books the pickup. A contractor's demolition job is put through.
frontDesk:
  businessName: "Your Junk Removal Co."
  icon: "lu:truck"
  booking:
    lines:
      - { who: desk, at: "0:00", say: "Thanks for calling Your Junk Removal Co., this is the virtual assistant. How can I help?" }
      - { who: caller, at: "0:04", say: "I'm clearing out my mom's garage. There's an old couch, a fridge and a lot of boxes." }
      - { who: desk, at: "0:12", say: "I can help with that. Can you text a few photos to this number? We'll send a price range before the pickup." }
      - { who: caller, at: "0:21", say: "Sure, I'll send them now. Do you come out to Westfield?" }
      - { who: desk, at: "0:26", say: "We do. The earliest pickup is Monday at 8 AM. Should I book that for you?" }
      - { who: caller, at: "0:32", say: "Yes please." }
    jobs:
      - { day: 0, start: 10, hours: 3, title: "Estate cleanout", detail: "Truck 1" }
      - { day: 1, start: 7, hours: 4, title: "Shed demolition", detail: "Crew B" }
      - { day: 1, start: 12, hours: 1, title: "Mattress pickup" }
      - { day: 2, start: 8, hours: 2, title: "Hot tub removal" }
      - { day: 2, start: 11, hours: 1, title: "Appliance pickup" }
      - { day: 4, start: 7, hours: 3, title: "Basement cleanout", detail: "Truck 2" }
      - { day: 4, start: 11, hours: 1, title: "Debris haul-away" }
    booked:
      title: "Garage cleanout"
    text:
      message: "Hi from Your Junk Removal Co.! Your garage cleanout pickup is booked for Monday, November 23 at 8:00 AM in Westfield. Text your photos here and we'll send a price range."
      reply: "Sending them now!"
    bookedCaption: "On your schedule, with a text to the customer."
  transfer:
    lines:
      - { who: desk, at: "0:00", say: "Thanks for calling Your Junk Removal Co., this is the virtual assistant. How can I help?" }
      - { who: caller, at: "0:05", say: "I'm a contractor with a kitchen gut job starting next week. Can I talk to the owner about the demolition?" }
      - { who: desk, at: "0:13", say: "Of course. I'll put you through to the owner now." }
    note: "Contractor: interior demolition for a kitchen gut, starting next week."
---
