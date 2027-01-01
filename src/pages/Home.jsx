import {
  ArrowUp,
  Bot,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  ImagePlus,
  LogOut,
  Mail,
  Plus,
  Settings2,
  Trash2,
  UserRound,
  Workflow,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useDispatch, useSelector } from "react-redux";
import { useRef, useState } from "react";
import { logout } from "@/features/auth";
import { setUserData } from "@/redux/userSlice";
import { Textarea } from "@/components/ui/textarea";
import { setSelectedAgent } from "@/redux/agentSlic";
import { agentChat, chat, resumeChat } from "@/features/chat";
import { FaInstagram } from "react-icons/fa";

const hideScrollbar =
  "[-ms-overflow-style:none] [scrollnar-width:none] [&::-webkit-scrollbar]:hidden";
const darkPanel = "border border-white/10 bg-white/[0.4]  backdrop-blur-xl";
const menuContent =
  "rounded-2xl border border-white/10 bg-[#1d2026]/95 p-1.5 text-zinc-100 shadow-2xl shadow-black/50 backdrop-blur-xl";
const menuItem = "rounded-xl text-zinc-300 focus:bg-white/10 focus:text-white";
const menuSeparator = "bg-white/10";
const iconBtn =
  "size-9 rounded-xl border border-white/10 bg-white/[0.05] p-0 text-zinc-300 hover:bg-white/10 hover:text-white";
const whiteBtn =
  "rounded-xl border-0 bg-white text-zinc-900 hover:bg-zinc-200 hover:text-zinc-900";

export default function Home() {
  const [logoutLoding, setLogoutLoding] = useState(false);
  const { userData } = useSelector((state) => state.user);
  const { agents, selectedAgent } = useSelector((state) => state.agent);
  const dispatch = useDispatch();
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadImage, setUploadImage] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(null);
  const [approvalLoading, setApprovalLoading] = useState(false);
  const fileInputRef = useRef(null);
  const [aiLoading, setAiLoading] = useState(false);

  const handleLogout = async () => {
    try {
      setLogoutLoding(true);
      await logout();
      dispatch(setUserData(null));
      setLogoutLoding(false);
    } catch (error) {
      console.log(error);
    }
  };
  const clearSelectedImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setSelectedImage(null);
    setImagePreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };
  const handleSelectImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      setMessages((prev) => {
        return [
          ...prev,
          {
            role: "assistant",
            content: "Please select a valid image file.",
          },
        ];
      });
      return;
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };
  const createPendingApproval = (res) => {
    const approvalData = res.interrupts?.[0].value;
    if (!approvalData) return false;
    if (approvalData.type === "email_approval") {
      setPendingApproval({
        type: "email",
        email: {
          to: approvalData.email.to || "",
          subject: approvalData.email.subject || "",
          body: approvalData.email.body || "",
        },
      });
      setMessages((prev) => {
        return [
          ...prev,
          {
            role: "assistant",
            content: approvalData?.messages || "something went wrong",
          },
        ];
      });
      return true;
    }
    if (approvalData.type === "calender_event_approval") {
      setPendingApproval({
        type: "calendar",
        event: {
          summary: approvalData.event.summary ?? "",
          description: approvalData.event.description ?? "",
          startDateTime: approvalData.event.startDateTime ?? "",
          endDateTime: approvalData.event.endDateTime ?? "",
          timeZone: approvalData.event.timeZone ?? "Asia/Kolkata",
        },
      });
      setMessages((prev) => {
        return [
          ...prev,
          {
            role: "assistant",
            content: approvalData?.messages || "something went wrong",
          },
        ];
      });
      return true;
    }
    if (approvalData.type === "instagram_post_approval") {
      setPendingApproval({
        type: "instagram",
        imageUrl: approvalData.imageUrl,
        caption: approvalData.caption,
      });
      setMessages((prev) => {
        return [
          ...prev,
          {
            role: "assistant",
            content: approvalData?.messages || "something went wrong",
          },
        ];
      });
      return true;
    }
    return false;
  };
  const uploadTOCloudinary = async () => {
    if (uploadImage?.secure_url) return uploadImage;
    if (!selectedImage) return null;
    const cloudinaryCloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const cloudinaryUploadPreset = import.meta.env
      .VITE_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudinaryCloudName || !cloudinaryUploadPreset) {
      throw new Error("Cloudinart config missing ");
    }
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedImage);
      formData.append("upload_preset", cloudinaryUploadPreset);
      formData.append("folder", "automate-ai/instagram");
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`,
        {
          method: "POST",
          body: formData,
        },
      );
      const data = await response.json();
      if (!response.ok || !data?.secure_url) {
        throw new Error(
          data?.error?.message || "Cloudinary image upload failed",
        );
      }

      const image = {
        secure_url: data.secure_url,
        public_id: data.public_id,
        width: data.width,
        height: data.height,
        format: data.format,
      };
      console.log("image_url", image.secure_url);
      setUploadImage(image);
      setImageUploading(false);
      return image;
    } catch (error) {
      console.log(error);
      setImageUploading(false);
    }
  };
  const handleNewChat = () => {
    if (aiLoading || imageUploading || approvalLoading) return;
    setMessages([]);
    setMessage("");
    setSelectedImage(null);
  };
  const handleSubmit = async () => {
    setAiLoading(true);
    if ((!message && !selectedImage) || pendingApproval || approvalLoading) {
      setAiLoading(false);
      return;
    }

    try {
      let finalmessage = message;
      const msz = message;
      setMessage("");

      let image = uploadImage;
      if (selectedImage && !image?.secure_url) {
        setImageUploading(true);
        image = await uploadTOCloudinary();
        setImageUploading(false);
      }
      if (image?.secure_url) {
        finalmessage += `\n\nAttached Image URL: ${image.secure_url}`;
        finalmessage += `\nImage Public ID: ${image.public_id || ""}`;
      }

      console.log("Final message:", finalmessage);
      setMessages((prev) => {
        return [
          ...prev,
          {
            role: "user",
            content: finalmessage,
            image_url: image?.secure_url,
          },
        ];
      });
      if (!selectedAgent) {
        const res = await chat(msz);
        setMessage("");
        clearSelectedImage();
        console.log(res?.response?.data?.message);
        setAiLoading(false);
        setMessages((prev) => {
          return [
            ...prev,
            {
              role: "assistant",
              content:
                res?.aiResponse ||
                res?.response?.data?.message ||
                "Something went wrong...",
            },
          ];
        });

        return;
      } else {
        const res = await agentChat(finalmessage, selectedAgent);
        setAiLoading(false);
        if (res.interrupted) {
          clearSelectedImage();
          createPendingApproval(res);
          return;
        }
        setMessages((prev) => {
          return [
            ...prev,
            {
              role: "assistant",
              content:
                res?.aiResponse ||
                res?.response?.data?.message ||
                "Something went wrong...",
            },
          ];
        });
        clearSelectedImage();
        return;
      }
    } catch (error) {
      console.log(error);
    }
  };

  const renderApprovalDetails = () => {
    if (!pendingApproval) return null;
    if (pendingApproval.type === "email") {
      return (
        <>
          <div className="space-y-3 rounded-xl border border-white/[0.06] bg-black/20 p-3.5">
            <div>
              <p className="mb-1 text-xs text-zinc-500">To</p>
              <p className="break-all text-sm">
                {pendingApproval?.email?.to || "Not provided"}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs text-zinc-500">Subject</p>
              <p className="text-sm">
                {pendingApproval?.email?.subject || "Not provided"}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs text-zinc-500">Body</p>
              <p className="whitespace-pre-wrap break-words text-sm text-zinc-300">
                {pendingApproval?.email?.body || "Not provided"}
              </p>
            </div>
          </div>
        </>
      );
    }
    if (pendingApproval.type === "calendar") {
      return (
        <>
          <div className="space-y-3 rounded-xl border border-white/[0.06] bg-black/20 p-3.5">
            <div>
              <p className="mb-1 text-xs text-zinc-500">Title</p>
              <p className="break-all text-sm">
                {pendingApproval?.event?.summary || "Not provided"}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs text-zinc-500">Description</p>
              <p className="text-sm">
                {pendingApproval?.event?.description || "Not provided"}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs text-zinc-500">Start</p>
              <p className="flex items-center gap-2 text-sm">
                <Calendar size={15} />
                {pendingApproval?.event?.startDateTime
                  ? new Date(
                      pendingApproval.event.startDateTime,
                    ).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: pendingApproval.event.timeZone,
                    })
                  : "Not provided"}
              </p>
            </div>
            <div>
              <p className="mb-1 text-xs text-zinc-500">End</p>
              <p className="flex items-center gap-2 text-sm">
                <Clock size={15} />
                {pendingApproval?.event?.endDateTime
                  ? new Date(pendingApproval.event.endDateTime).toLocaleString(
                      "en-IN",
                      {
                        dateStyle: "medium",
                        timeStyle: "short",
                        timeZone: pendingApproval.event.timeZone,
                      },
                    )
                  : "Not provided"}
              </p>
              <p className="text-xs text-zinc-500">
                Timezone: {pendingApproval?.event?.timeZone}
              </p>
            </div>
          </div>
        </>
      );
    }

    return (
      <>
        <div className="space-y-3 rounded-xl border border-white/[0.06] bg-black/20 p-3.5">
          {pendingApproval?.imageUrl && (
            <img
              src={pendingApproval.imageUrl}
              alt="Instagram post preview"
              className="max-h-72 w-full rounded-lg object-contain"
            />
          )}

          <div>
            <p className="mb-1 text-xs text-zinc-500">Caption</p>
            <p className="whitespace-pre-wrap break-words text-sm text-zinc-200">
              {pendingApproval?.caption || "No caption provided"}
            </p>
          </div>
        </div>
      </>
    );
  };

  const handleApproval = async (approved) => {
    try {
      if (!pendingApproval || approvalLoading) return;
      setApprovalLoading(true);
      const res = await resumeChat(approved, selectedAgent);
      console.log(res);
      if (res.interrupted) {
        clearSelectedImage();
        createPendingApproval(res);
        return;
      }
      setMessages((prev) => {
        return [
          ...prev,
          {
            role: "assistant",
            content:
              res?.aiResponse ||
              res?.response?.data?.message ||
              "Something went wrong...",
          },
        ];
      });
      setPendingApproval(null);
      setApprovalLoading(false);
    } catch (error) {
      console.log(error);
      setPendingApproval(null);
      setApprovalLoading(false);
    }
  };
  return (
    <>
      <div className="relative flex h-dvh flex-col overflow-hidden bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,#2b2f3a_0%,#191b21_55%,#121317_100%)] text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.35)_100%)]"
        />
        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
          <header className="z-30 flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
            <Link to={"/"} className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-white text-zinc-900">
                <Workflow size={17} />
              </span>
              <span className="text-sm font-medium tracking-tight">
                Automate AI
              </span>
            </Link>
            <div className="flex items-center gap-2.5">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="outline" className={iconBtn}>
                      <Workflow size={17} />
                    </Button>
                  }
                />
                <DropdownMenuContent
                  align="end"
                  className={`w-56 ${menuContent}`}
                >
                  <DropdownMenuItem asChild>
                    <Link
                      className="flex items-center hover:text-white gap-2.5 py-2.5"
                      to={"/agents"}
                    >
                      <Bot /> My Agents
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className={menuSeparator} />
                  <DropdownMenuItem asChild>
                    <Link
                      className="flex items-center hover:text-white gap-2.5 py-2.5"
                      to={"/agents/new"}
                    >
                      <Plus /> Create New Agent
                    </Link>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator className={menuSeparator} />
                  <DropdownMenuItem asChild>
                    <Link
                      className="flex items-center hover:text-white gap-2.5 py-2.5"
                      to={"/integrations"}
                    >
                      <Settings2 /> Integration
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Open profile Menu"
                      className="flex size-9 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]"
                    >
                      {userData?.profilePicture ? (
                        <img
                          alt="Profile"
                          src={userData.profilePicture}
                          className="size-full object-cover"
                        />
                      ) : (
                        <UserRound size={17} className="text-zinc-300" />
                      )}
                    </button>
                  }
                />
                <DropdownMenuContent
                  align="end"
                  className={`w-64 ${menuContent}`}
                >
                  <div className="flex items-center gap-3 px-3 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {userData?.name || "User"}
                      </p>
                      <p className="truncate text-xs text-zinc-500">
                        {userData?.email || "Email"}
                      </p>
                    </div>
                  </div>

                  <DropdownMenuSeparator className={menuSeparator} />
                  <DropdownMenuItem
                    asChild
                    className={
                      "cursor-pointer gap-2.5 rounded-xl py-2.5 text-red-400 focus:bg-red-500/10 focus:text-red-400"
                    }
                    onClick={(e) => {
                      e.preventDefault;
                      handleLogout();
                    }}
                  >
                    {logoutLoding ? (
                      "Logging out"
                    ) : (
                      <>
                        <LogOut size={16} /> Logout
                      </>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex min-h-0 flex-1 flex-col">
            <section className="flex min-h-0 flex-1 flex-col">
              <div
                className={`min-h-0 flex-1 overflow-y-auto ${hideScrollbar}`}
              >
                <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-5 px-4 py-8">
                  {messages.length === 0 ? (
                    <>
                      <div className="flex flex-1 flex-col items-center justify-center pb-8 text-center">
                        <div className="mb-7 grid size-14 place-items-center rounded-2xl bg-white text-zinc-900">
                          <Workflow size={26} />
                        </div>
                        <p className="text-base text-violet-300/80">
                          Hi, {userData?.name || "User"}
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                          Can I help you with anything?
                        </h1>
                        <p className="mt-4 max-w-sm text-xs leading-5 text-zinc-500">
                          Ask questions, automate tasks, or upload an image to
                          prepare an Instagram post.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      {messages.map((message, index) => {
                        return (
                          <>
                            <div
                              key={index}
                              className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                            >
                              {message.role === "assistant" && (
                                <div className="mr-3 mt-1 grid size-8 shrink-0 place-items-center rounded-lg bg-white text-zinc-900">
                                  <Workflow size={15} />
                                </div>
                              )}
                              <div
                                className={`max-w-[90%] break-words px-4 py-3 text-sm leading-7 sm:max-w-[80%] ${
                                  message.role === "user"
                                    ? `rounded-2xl rounded-br-md text-white ${darkPanel}`
                                    : "text-zinc-200"
                                }`}
                              >
                                {message?.image_url && (
                                  <>
                                    <img
                                      src={message?.image_url}
                                      alt="Attached image"
                                      className="mb-3 max-h-64 rounded-lg object-contain"
                                    />
                                  </>
                                )}
                                <p className="whitespace-pre-wrap">
                                  {message.content}
                                </p>
                              </div>
                            </div>
                          </>
                        );
                      })}
                      {pendingApproval && (
                        <>
                          <div className={`rounded-2xl p-4 ${darkPanel}`}>
                            <div className="mb-4 flex items-center gap-3">
                              <div
                                className={`flex size-10 items-center justify-center rounded-xl ${
                                  pendingApproval?.type === "calendar"
                                    ? "bg-violet-400/10"
                                    : pendingApproval?.type === "instagram"
                                      ? "bg-pink-400/10"
                                      : "bg-amber-400/10"
                                }`}
                              >
                                {pendingApproval?.type === "calendar" ? (
                                  <Calendar className="size-5 text-violet-400" />
                                ) : pendingApproval?.type === "instagram" ? (
                                  <FaInstagram className="size-5 text-pink-400" />
                                ) : (
                                  <Mail className="size-5 text-amber-400" />
                                )}
                              </div>

                              <div>
                                <h3 className="text-sm font-semibold">
                                  {pendingApproval?.type === "calendar"
                                    ? "Calendar Approval Required"
                                    : pendingApproval?.type === "instagram"
                                      ? "Instagram Publish Approval"
                                      : "Email Approval Required"}
                                </h3>

                                <p className="text-xs text-zinc-400">
                                  {pendingApproval?.type === "instagram"
                                    ? "Review the image and caption before publishing."
                                    : pendingApproval?.type === "calendar"
                                      ? "Review the event before creating it."
                                      : "Review the email before sending."}
                                </p>
                              </div>
                            </div>

                            {renderApprovalDetails()}
                            <div className="mt-4 flex justify-end gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                disabled={approvalLoading}
                                onClick={() => handleApproval(false)}
                                className="rounded-xl border-red-500/25 bg-transparent text-red-400 hover:bg-red-500/10 hover:text-red-300"
                              >
                                <X className="mr-2 size-4" />
                                {approvalLoading ? "Processing..." : "Reject"}
                              </Button>
                              <Button
                                type="button"
                                disabled={approvalLoading}
                                onClick={() => handleApproval(true)}
                                className={whiteBtn}
                              >
                                <Check className="mr-2 size-4" />
                                {approvalLoading
                                  ? "Processing..."
                                  : pendingApproval?.type === "calendar"
                                    ? "Approve & Create"
                                    : pendingApproval?.type === "instagram"
                                      ? "Approve & Publish"
                                      : "Approve & Send"}
                              </Button>
                            </div>
                          </div>
                        </>
                      )}
                      {aiLoading && (
                        <>
                          <div className="flex items-center gap-3">
                            <div className="grid size-8 place-items-center rounded-lg bg-white text-zinc-900">
                              <Workflow size={15} className="animate-pulse" />
                            </div>
                            <div className="text-sm text-zinc-400">
                              {imageUploading
                                ? "Uploading image to Cloudinary..."
                                : "Automate Ai is thinking..."}
                            </div>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="z-20 w-full shrink-0 px-3 pb-3 pt-2 sm:px-5 sm:pb-4">
                <form
                  className={`mx-auto w-full max-w-2xl rounded-2xl p-3 transition-colors focus-within:border-white/25 ${darkPanel}`}
                >
                  {imagePreview && (
                    <>
                      <div className="mb-3 flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-2.5">
                        <img
                          src={imagePreview}
                          alt="Selected upload preview"
                          className="size-20 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs text-zinc-300">
                            {selectedImage?.name}
                          </p>
                          <p className="mt-1 text-[11px] text-zinc-500">
                            {uploadImage
                              ? "Uploaded to Cloudinary"
                              : "Will upload to Cloudinary when sent"}
                          </p>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label="Remove image"
                            onClick={clearSelectedImage}
                            className="size-8 text-zinc-400 hover:text-red-400"
                          >
                            <Trash2 size={15} />
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                  <Textarea
                    id="agent-prompt"
                    onChange={(e) => {
                      e.preventDefault();
                      setMessage(e.target.value);
                    }}
                    value={message}
                    name="prompt"
                    placeholder="Ask me anything..."
                    className={`min-h-20 resize-none border-0 !bg-transparent px-2 py-1.5 text-sm text-white placeholder:text-zinc-400 placeholder:opacity-100 shadow-none focus-visible:ring-0 ${hideScrollbar}`}
                  />
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Button
                        onClick={() => fileInputRef.current.click()}
                        type="button"
                        variant="ghost"
                        aria-label="Attach image"
                        title="Attach image"
                        className="size-8 rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white"
                      >
                        <input
                          onChange={(e) => {
                            handleSelectImage(e);
                          }}
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          hidden
                        />
                        <ImagePlus size={17} />
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-8 max-w-48 gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 text-xs text-zinc-300 hover:bg-white/10 hover:text-white"
                          >
                            <Bot size={14} className="shrink-0" />
                            <span className="truncate">
                              {selectedAgent || "No Agent"}
                            </span>
                            <ChevronDown size={14} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="start"
                          side="top"
                          className={`mb-2 w-60 ${menuContent}`}
                        >
                          {!agents && (
                            <DropdownMenuItem className={menuItem}>
                              No Agent Found
                            </DropdownMenuItem>
                          )}
                          {agents?.map((element, index) => {
                            return (
                              <>
                                <DropdownMenuItem
                                  key={index}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    dispatch(setSelectedAgent(element?.name));
                                  }}
                                  className={`cursor-pointer gap-2 ${menuItem}`}
                                >
                                  <Bot
                                    size={15}
                                    className="shrink-0 text-violet-300"
                                  />
                                  <span className="truncate">
                                    {element?.name}
                                  </span>
                                  {selectedAgent === element?.name && (
                                    <Check className="ml-auto text-xs text-violet-300" />
                                  )}
                                </DropdownMenuItem>
                              </>
                            );
                          })}
                          <DropdownMenuSeparator className={menuSeparator} />
                          <DropdownMenuItem asChild className={menuItem}>
                            <Link
                              className="flex items-center gap-2"
                              to={"/agents/new"}
                            >
                              <Plus size={16} /> Create New Agent
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={
                          approvalLoading || aiLoading || imageUploading
                        }
                        onClick={() => {
                          handleNewChat();
                        }}
                        className="h-8 rounded-lg border border-transparent px-3 text-xs font-medium text-zinc-400 transition-all duration-200 ease-in-out hover:border-white/10 hover:bg-white/10 hover:text-white active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
                      >
                        New Chat
                      </Button>
                      <Button
                        disabled={
                          approvalLoading || aiLoading || imageUploading
                        }
                        type="submit"
                        size="icon"
                        aria-label="Send message"
                        className={`size-8 shrink-0 ${whiteBtn} disabled:bg-white/10 disabled:text-zinc-500`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleSubmit();
                        }}
                      >
                        <ArrowUp size={16} />
                      </Button>
                    </div>
                  </div>
                </form>
              </div>
            </section>
          </main>
        </div>
      </div>
    </>
  );
}
