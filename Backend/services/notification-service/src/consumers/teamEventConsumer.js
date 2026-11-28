const Notification = require("../models/Notification");
const {
  getChannel,
  QUEUE_NAME,
} = require("../config/rabbitmq");

const consumeTeamMemberAddedEvents = async () => {
  const channel = getChannel();

  await channel.consume(
    QUEUE_NAME,
    async (message) => {
      if (!message) {
        return;
      }

      try {
        const event = JSON.parse(message.content.toString());

        if (event.event !== "team.member.added") {
          channel.ack(message);
          return;
        }

        await Notification.create({
          userId: event.memberId,
          type: "team_member_added",
          title: "You have joined a team",
          message:
            "Your request to join the project has been accepted.",
          data: {
            projectId: event.projectId,
            teamId: event.teamId,
            joinRequestId: event.joinRequestId,
            ownerId: event.ownerId,
          },
        });

        console.log(
          `Notification saved for member: ${event.memberId}`
        );

        channel.ack(message);
      } catch (error) {
        console.error(
          "Failed to process RabbitMQ event:",
          error.message
        );

        channel.nack(message, false, true);
      }
    },
    {
      noAck: false,
    }
  );

  console.log("Notification Service is consuming team.member.added events");
};

module.exports = {
  consumeTeamMemberAddedEvents,
};