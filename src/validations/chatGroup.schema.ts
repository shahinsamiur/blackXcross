import * as yup from "yup";

export const chatGroupNameSchema = yup
  .string()
  .trim()
  .min(1, "Group name is required.")
  .max(60, "Group name must be under 60 characters.")
  .required("Group name is required.");

export const validateChatGroupName = (name: string): string | null => {
  try {
    chatGroupNameSchema.validateSync(name);
    return null;
  } catch (error) {
    return error instanceof yup.ValidationError
      ? error.message
      : "Invalid group name.";
  }
};