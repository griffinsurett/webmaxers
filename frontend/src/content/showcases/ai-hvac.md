---
title: "AI front desk: HVAC"
service: ai
industry: hvac
# A no-heat call on a Sunday night, booked for first thing Monday. The
# assistant checks for a gas smell first, as a real HVAC desk would.
frontDesk:
  businessName: "Your Heating & Cooling Co."
  icon: "lu:thermometer"
  booking:
    callTime: "Sunday 9:41 PM"
    lines:
      - { who: desk, at: "0:00", say: "Thanks for calling Your Heating & Cooling Co., this is the virtual assistant. How can I help?" }
      - { who: caller, at: "0:04", say: "Our furnace stopped blowing heat and the house is down to 58 degrees." }
      - { who: desk, at: "0:11", say: "Sorry about that. First, do you smell gas anywhere in the house?" }
      - { who: caller, at: "0:16", say: "No gas smell, it's just quiet. Do you come out to Westfield?" }
      - { who: desk, at: "0:22", say: "We do. A technician can be there tomorrow at 8 AM. Should I book that for you?" }
      - { who: caller, at: "0:28", say: "Yes please." }
    calendarTitle: "This week"
    jobs:
      - { day: 0, start: 10, hours: 3, title: "Furnace install", detail: "Tech 2" }
      - { day: 1, start: 7, hours: 2, title: "AC tune-up" }
      - { day: 1, start: 10, hours: 3, title: "Heat pump install", detail: "Tech 1" }
      - { day: 2, start: 8, hours: 1, title: "Maintenance visit" }
      - { day: 2, start: 11, hours: 2, title: "Boiler repair" }
      - { day: 3, start: 9, hours: 2, title: "Duct cleaning" }
      - { day: 4, start: 7, hours: 3, title: "Rooftop unit service", detail: "Tech 3" }
      - { day: 4, start: 11, hours: 1, title: "System estimate" }
    booked:
      title: "No-heat repair"
    text:
      time: "Sunday 9:43 PM"
      message: "Hi from Your Heating & Cooling Co.! Your no-heat repair is booked for Monday, November 23 at 8:00 AM in Westfield. Your technician will text when they're on the way."
    bookedCaption: "On your schedule, with a text to the homeowner."
  transfer:
    callTime: "Monday 2:18 PM"
    lines:
      - { who: desk, at: "0:00", say: "Thanks for calling Your Heating & Cooling Co., this is the virtual assistant. How can I help?" }
      - { who: caller, at: "0:05", say: "I manage a shopping center with six rooftop units. I'd like to talk to the owner about a service contract." }
      - { who: desk, at: "0:13", say: "Of course. I'll put you through to the owner now." }
    note: "Commercial service contract: six rooftop units at a shopping center. Asked to speak with the owner."
---
